'use strict'; /* Login screen: key in, session cookie out, then straight to the panel. */
  (function ()  {
   var form = document.getElementById('loginForm'); var input = document.getElementById('keyInput'); var btn = document.getElementById('unlockBtn'); var msg = document.getElementById('msg'); var pasteBtn = document.getElementById('pasteBtn');  /**
   * Turnstile. The site key is stamped into #tsWrap server-side; if it is blank
   * (CAPTCHA not configured) or still the unreplaced placeholder, the whole
   * check stays off and login behaves exactly as before.
   */
 var tsWrap = document.getElementById('tsWrap'); var siteKey = tsWrap ? (tsWrap.getAttribute('data-sitekey') || '') : ''; var captchaOn = !!siteKey && siteKey.charAt(0) !== '@'; var captchaToken = ''; var widgetId = null;  window.onTurnstileReady = function ()  {
     if (!captchaOn || !window.turnstile || !tsWrap) return; widgetId = window.turnstile.render(tsWrap,
     {
       sitekey: siteKey, theme: 'dark', callback: function (t)  {
        captchaToken = t;
        say('');
      }, 'expired-callback': function ()  {
        captchaToken = '';
      }, 'error-callback': function ()  {
        captchaToken = '';
      },
    });
  };  // Turnstile tokens are single-use: after any failed attempt, get a fresh one. function resetCaptcha()  {
     captchaToken = ''; if (widgetId !== null && window.turnstile)  {
       try  {
        window.turnstile.reset(widgetId);
      } catch (_)  {
      }
    }
  }    /**
   * Stable per-browser device id. moco-auth binds a key to its first
   * max_devices devices, so this has to survive reloads or every visit would
   * look like a new device and burn a slot.
   */
 function deviceId()  {
     var id = null; try  {
      id = localStorage.getItem('rx_device');
    } catch (_)  {
    }     if (id && /^[0-9a-f] {
      32,
      128
    }
    $/.test(id)) return id;  var bytes = new Uint8Array(32); crypto.getRandomValues(bytes); id = Array.prototype.map.call(bytes,
    function (b)  {
       return ('0'+ b.toString(16)).slice(-2);
    }).join(''); try  {
      localStorage.setItem('rx_device',
      id);
    } catch (_)  {
    }     return id;
  }    function say(text,
  ok)  {
     msg.textContent = text || ''; msg.className = 'msg' + (ok ? ' ok' : '');
  }    function busy(on)  {
     btn.disabled = on; input.readOnly = on;
  }    pasteBtn.addEventListener('click',
  function ()  {
     if (!navigator.clipboard || !navigator.clipboard.readText)  {
       input.focus(); return say('Paste with your keyboard — the browser blocked clipboard access.');
    }     navigator.clipboard.readText().then(function (text)  {
       input.value = (text || '').trim(); input.focus(); say('');
    }).catch(function ()  {
       input.focus(); say('Paste with your keyboard — the browser blocked clipboard access.');
    });
  });  form.addEventListener('submit',
  function (ev)  {
     ev.preventDefault(); var key = input.value.trim(); if (!key)  {
      input.focus();
      return say('Enter your access key.');
    }     if (captchaOn && !captchaToken)  {
      return say('Complete the verification check first.');
    }      busy(true); say('');  fetch('/api/login',
     {
       method: 'POST', headers:  {
        'Content-Type': 'application/json'
      }, credentials: 'same-origin', body: JSON.stringify({
        key: key,
        hwid: deviceId(),
        captcha: captchaToken
      }),
    }).then(function (r)  {
       return r.json().then(function (j)  {
        return  {
          status: r.status,
          body: j
        };
      });
    }).then(function (res)  {
       if (res.status === 200 && res.body.ok)  {
         say('Unlocked. Opening…',
        true); location.href = '/app'; return;
      }       busy(false); if (res.status === 503 && res.body.error === 'MAINTENANCE')  {
         showMaintenance({
          on: true,
          message: res.body.message || '',
          since: 0
        }); return checkMaintenance();
      }       resetCaptcha(); say(res.body.message || friendly(res.body.error));
    }).catch(function ()  {
       busy(false); resetCaptcha(); say('Could not reach the server. Check your connection.');
    });
  });  function friendly(code)  {
     switch (code)  {
       case 'INVALID_KEY':   return 'This key does not exist.'; case 'KEY_EXPIRED':   return 'This key has expired.'; case 'KEY_BANNED':    return 'This key is banned.'; case 'KEY_REVOKED':   return 'This key has been revoked.'; case 'KEY_PAUSED':    return 'This key is frozen. Contact your seller.'; case 'MAX_DEVICES':   return 'This key is already bound to another device.'; case 'IN_USE':        return 'This key is signed in somewhere else. Sign out there first.'; case 'CAPTCHA_FAILED': return 'Verification failed. Complete the check and try again.'; case 'MAINTENANCE':   return 'Under maintenance. Try again shortly.'; case 'RATE_LIMITED':  return 'Too many attempts. Wait a minute.'; default:              return 'Login failed. Check your key and try again.';
    }
  }    /**
   * Maintenance (switched on from the Telegram bot). This page is a static
   * snapshot, so it asks the server and swaps the form for the maintenance card.
   * While maintenance lasts it re-checks every 20 s; when it ends, a player whose
   * session survived goes straight back to the panel, anyone else gets the form.
   */
 var maint = document.getElementById('maint'); var maintMsg = document.getElementById('maintMsg'); var maintSince = document.getElementById('maintSince'); var maintSinceRow = document.getElementById('maintSinceRow'); var maintOn = false; var maintTimer = null;  if (maint && window.RX_ICONS)  {
     Array.prototype.forEach.call(maint.querySelectorAll('[data-ico]'),
    function (slot)  {
       var svg = window.RX_ICONS.make(slot.getAttribute('data-ico'),
      'ico'); if (svg) slot.appendChild(svg);
    });
  }    function ago(ms)  {
     var m = Math.max(1,
    Math.floor(ms / 60000)); if (m < 60) return m + ' min'; var h = Math.floor(m / 60); if (h < 48) return h + 'h ' + (m % 60) + 'm'; return Math.floor(h / 24) + 'd ' + (h % 24) + 'h';
  }    function showMaintenance(m)  {
     if (!maint)  {
      if (m.on) say(m.message || 'Under maintenance. Try again shortly.');
      return;
    }   // older cached page     maintOn = !!m.on; form.hidden = maintOn; maint.hidden = !maintOn; if (!maintOn) return; maintMsg.textContent = m.message || 'We are improving the service. Please check back soon.'; if (m.since > 0)  {
       maintSince.textContent = 'Started ' + ago(Date.now() - m.since) + ' ago.'; maintSinceRow.hidden = false;
    } else  {
       maintSinceRow.hidden = true;
    }
  }    function checkMaintenance()  {
     clearTimeout(maintTimer); if (!maint) return Promise.resolve(); return fetch('/api/maintenance',
     {
      credentials: 'same-origin',
      cache: 'no-store'
    })       .then(function (r)  {
      return r.ok ? r.json() : null;
    })       .then(function (m)  {
       if (!m) return; var was = maintOn; showMaintenance(m); if (was && !m.on)  {
         // Over: the panel kept the session through maintenance, so try it first. return fetch('/api/me',
         {
          credentials: 'same-origin',
          cache: 'no-store'
        }).then(function (r)  {
           if (r.ok)  {
            location.href = '/app';
            return;
          }             say('We are back. Sign in to continue.',
          true); input.focus();
        });
      }
    })       .catch(function ()  {
    })       .then(function ()  {
       if (maintOn) maintTimer = setTimeout(checkMaintenance,
      20000);
    });
  }    // Carry over the reason the panel signed this browser out.   try  {
     var notice = sessionStorage.getItem('rx_notice'); if (notice)  {
      say(notice);
      sessionStorage.removeItem('rx_notice');
    }
  } catch (_)  {
  }    checkMaintenance(); input.focus();
})();