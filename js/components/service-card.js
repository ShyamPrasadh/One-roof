/**
 * Card for a worker / equipment / site-visit service.
 */
import {ILLUSTRATIONS, serviceArt, servicePhoto} from '../assets.js';
import {actionArgs} from '../core/events.js';
import {escapeHtml, rupees} from '../core/util.js';
import {serviceDescription, serviceName, t} from '../i18n/index.js';
export const serviceCard=s=>`<article class="sc ${s.on?'':'na'}"><div class="sci${ILLUSTRATIONS[s.id]&&!servicePhoto(s)?' hasil':''}">${serviceArt(s)}</div><div class="scb"><b>${escapeHtml(serviceName(s))}</b><span class="rt5">${rupees(s.rate)}<small> ${t('per_day')}</small></span>${serviceDescription(s)?`<p>${escapeHtml(serviceDescription(s))}</p>`:''}<button class="b ${s.on?'bp':''}" ${s.on?'':'disabled'} data-act="openBooking" data-args="${actionArgs(s.id)}">${s.on?(s.kind=='rent'?t('rent'):t('book')):t('unavailable')}</button></div></article>`;
