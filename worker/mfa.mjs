// RFC 6238, SHA-1, 6 digits, 30 seconds; AES-GCM protected secrets.
const enc=new TextEncoder(),dec=new TextDecoder();
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
const unhex=s=>Uint8Array.from(s.match(/../g)||[],v=>parseInt(v,16));
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export const secretOK=s=>typeof s==='string'&&/^[A-Z2-7]{32}$/.test(s);
function decode(s){let bits=0,buf=0,out=[];for(const c of s){const v=alphabet.indexOf(c);if(v<0)throw Error('Invalid base32');buf=(buf<<5)|v;bits+=5;if(bits>=8){bits-=8;out.push((buf>>bits)&255);}}return Uint8Array.from(out);}
export async function totp(secret,step){const k=await crypto.subtle.importKey('raw',decode(secret),{name:'HMAC',hash:'SHA-1'},false,['sign']);const b=new ArrayBuffer(8);new DataView(b).setBigUint64(0,BigInt(step));const h=new Uint8Array(await crypto.subtle.sign('HMAC',k,b));const i=h[h.length-1]&15;const n=new DataView(h.buffer).getUint32(i)&0x7fffffff;return String(n%1000000).padStart(6,'0');}
export async function matchingStep(secret,code,at=Date.now()){if(!secretOK(secret)||typeof code!=='string'||!/^\d{6}$/.test(code))return null;const t=Math.floor(at/30000);for(const step of [t,t-1,t+1]){if(step>=0&&await totp(secret,step)===code)return step;}return null;}
async function encryptionKey(env){if(typeof env.MFA_ENCRYPTION_KEY!=='string'||! /^(?:[0-9a-f]{64})$/.test(env.MFA_ENCRYPTION_KEY))throw Error('MFA encryption key unavailable');return crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',enc.encode('raz-mfa-encryption-v1:'+env.MFA_ENCRYPTION_KEY)),{name:'AES-GCM'},false,['encrypt','decrypt']);}
export async function seal(secret,login,env){const iv=crypto.getRandomValues(new Uint8Array(12));const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode('raz-mfa-v1:'+login)},await encryptionKey(env),enc.encode(secret));return hex(iv)+'.'+hex(data);}
export async function unseal(sealed,login,env){if(typeof sealed!=='string'||!/^([a-f0-9]{24})\.([a-f0-9]{96})$/.test(sealed))throw Error('Invalid encrypted secret');const [iv,data]=sealed.split('.');return dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unhex(iv),additionalData:enc.encode('raz-mfa-v1:'+login)},await encryptionKey(env),unhex(data)));}
export const mfaRow=(db,login)=>db.prepare('SELECT sealed,last_step FROM club_staff_mfa WHERE login=?').bind(login).first();
// Atomic replay protection. Also rejects a code if the MFA configuration changed concurrently.
export async function consume(db,env,login,row,code){const step=await matchingStep(await unseal(row.sealed,login,env),code);if(step===null)return false;const result=await db.prepare('UPDATE club_staff_mfa SET last_step=? WHERE login=? AND sealed=? AND last_step<?').bind(step,login,row.sealed,step).run();return result.meta.changes===1;}
