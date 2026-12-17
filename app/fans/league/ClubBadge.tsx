import {Shirt,ShieldCheck,Crown} from 'lucide-react';
import type {ClubRole} from './model';

export function ClubBadge({role}:{role:ClubRole|'president'|null}) {
  if(!role)return null;
  const Icon=role==='president'?Crown:role==='player'?Shirt:ShieldCheck;
  return <span className={'lg-club-badge lg-club-'+role} title="Роль подтверждена клубом">
    <Icon aria-hidden="true" size={15} strokeWidth={2.2}/>{role==='president'?'Президент':role==='player'?'Игрок':'Сотрудник'}
  </span>;
}
