import 'server-only';
import { cache } from 'react';
import type { Department, Menu, Profile, Skill } from '@/lib/types';
import { backendGet } from './backend';

/** GETs that more than one feature needs. With cache() a page and its layout ask only once. */

export const getProfile = cache(() => backendGet<Profile>('/me'));

/** The menus of this user, in the order of the sidebar. Closed ones are not in it. */
export const getMenus = cache(() => backendGet<Menu[]>('/me/menus'));

export const getDepartments = () => backendGet<Department[]>('/departments');

export const getSkills = () => backendGet<Skill[]>('/skills');
