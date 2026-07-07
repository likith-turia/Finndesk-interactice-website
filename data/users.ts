import type { User } from '@/lib/schemas';

export const CURRENT_USER_ID = 'usr_turia';

export const USERS: User[] = [
  {
    id: 'usr_turia',
    name: 'Turia Kapoor',
    shortName: 'Turia',
    email: 'turia@ashirafoods.in',
    role: 'Founder',
    permissionRole: 'Admin',
    capTableEsopAccess: true,
    avatarInitials: 'TK',
    avatarColor: '#3B4A8C',
  },
  {
    id: 'usr_rohan',
    name: 'Rohan Mehta',
    shortName: 'Rohan',
    email: 'rohan.mehta@ashirafoods.in',
    role: 'CFO',
    permissionRole: 'Admin',
    capTableEsopAccess: true,
    avatarInitials: 'RM',
    avatarColor: '#7A4E4E',
  },
  {
    id: 'usr_sneha',
    name: 'Sneha Iyer',
    shortName: 'Sneha',
    email: 'sneha.iyer@ashirafoods.in',
    role: 'Finance Controller',
    permissionRole: 'Member',
    capTableEsopAccess: true,
    avatarInitials: 'SI',
    avatarColor: '#5A6F3E',
  },
  {
    id: 'usr_aditya',
    name: 'Aditya Rao',
    shortName: 'Aditya',
    email: 'aditya@rao-cs.com',
    role: 'Company Secretary',
    permissionRole: 'Member',
    capTableEsopAccess: true,
    avatarInitials: 'AR',
    avatarColor: '#7A4E9E',
  },
];
