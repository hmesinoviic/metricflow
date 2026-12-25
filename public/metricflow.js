/* MetricFlow: page views only, no cookies or persistent visitor identifier. */
(function () {
  'use strict';
  var script = document.currentScript;
  if (!script || !script.dataset.site || window.__metricflowLoaded) return;
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true) return;
  window.__metricflowLoaded = true;
  var site = script.dataset.site;
  var endpoint = new URL('/api/collect', script.src).href;
  var exclude = (script.dataset.exclude || '').split(',').map(function (v) { return v.trim(); }).filter(Boolean);
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    if (!window.crypto || !crypto.getRandomValues) return null;
    var a = crypto.getRandomValues(new Uint8Array(16));
    a[6] = (a[6]&15)|64; a[8]=(a[8]&63)|128;
    var s=Array.from(a).map(function(b){return b.toString(16).padStart(2,'0')}).join('');
    return s.slice(0,8)+'-'+s.slice(8,12)+'-'+s.slice(12,16)+'-'+s.slice(16,20)+'-'+s.slice(20);
  }
  var sid = uuid();
  if (!sid) return;
  try {
    var key = 'metricflow-session:' + site; var stored = sessionStorage.getItem(key);
    if (stored) sid = stored; else sessionStorage.setItem(key, sid);
  } catch (_) {}
  var initialReferrer = '';
  try { initialReferrer = new URL(document.referrer).hostname; } catch (_) {}
  var agent = navigator.userAgent || '';
  var device = /iPad|Tablet|Android(?!.*Mobile)/i.test(agent) ? 'Tablet' : /Mobi|Android|iPhone/i.test(agent) ? 'Mobile' : 'Desktop';
  var previousPath = '';
  function track() {
    var path = location.pathname;
    if (path === previousPath) return;
    previousPath = path;
    if (exclude.some(function (prefix) { return path === prefix || path.indexOf(prefix + '/') === 0; })) return;
    var id = uuid(); if (!id) return;
    var data = JSON.stringify({site:site,id:id,session:sid,path:path.slice(0,512),referrer:initialReferrer,device:device});
    fetch(endpoint,{method:'POST',mode:'cors',credentials:'omit',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:data,keepalive:true,referrerPolicy:'no-referrer'}).catch(function () {});
  }
  function schedule(){setTimeout(track,0)}
  var push=history.pushState,replace=history.replaceState;
  history.pushState=function(){var result=push.apply(this,arguments);schedule();return result};
  history.replaceState=function(){var result=replace.apply(this,arguments);schedule();return result};
  window.addEventListener('popstate',schedule);
  track();
})();
