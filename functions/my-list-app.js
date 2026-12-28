// v41.52 — <site>/my-list-app?k=…: the icon's own description, with the address that opens the list
import { listApp } from '../share/list-icon.mjs';
export const onRequestGet = ({ request, env }) => listApp(request, env);
