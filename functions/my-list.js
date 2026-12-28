// v41.52 — <site>/my-list?k=…: the page an iPhone's icon of the shopping list is made from (share/list-icon.mjs says why)
import { listPage } from '../share/list-icon.mjs';
export const onRequestGet = ({ request, env }) => listPage(request, env);
