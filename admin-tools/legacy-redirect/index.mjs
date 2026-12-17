// Separate Worker, deployed only after approval and verification of the new site.
const HOME='https://fc-razryvateli-v2.feanhorse.workers.dev';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
export default {fetch(request){
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{...headers,Allow:'GET, HEAD'}});
 const source=new URL(request.url),target=new URL(HOME);
 if(source.pathname.startsWith('/api/')||source.pathname==='/api')return new Response(null,{status:404,headers});
 // Build on a fixed origin; do not forward credential-bearing or arbitrary query strings.
 target.pathname=source.pathname;
 if(/^\/entry\/?$/.test(source.pathname)){
  const kind=source.searchParams.get('kind'),slug=source.searchParams.get('slug');
  if(['news','matches','squad'].includes(kind)&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug||'')){target.searchParams.set('kind',kind);target.searchParams.set('slug',slug);}
 }
 return new Response(null,{status:302,headers:{...headers,Location:target.href}});
}};
