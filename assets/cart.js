(function () {
  // Shopify's cart and checkout are not used. Players buy one product at a time
  // through the game backend, which charges in-game credits.
  if (/(^|\/)cart(\/|$)/.test(window.location.pathname)) {
    window.location.replace('/');
    return;
  }

  var STORAGE_KEY = 'meoportfolious_shop_session_id';
  var TOKEN_KEY = 'meoportfolious_purchase_token';
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  var TOKEN = /^[0-9a-f]{64}$/;

  function readStorage(key) {
    try {
      return sessionStorage.getItem(key || STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  function writeStorage(value, key) {
    try {
      sessionStorage.setItem(key || STORAGE_KEY, value);
    } catch (error) {}
  }

  // The game opens the store with ?shop_session_id=<uuid>. In-store links do not
  // carry it, so keep it in sessionStorage and fall back to that.
  var fromUrl = new URLSearchParams(window.location.search).get('shop_session_id');
  if (fromUrl && UUID.test(fromUrl)) writeStorage(fromUrl);
  var stored = readStorage();
  var shopSessionId = stored && UUID.test(stored) ? stored : null;

  // The purchase token comes in the URL fragment, which is never sent to servers or in the
  // Referer header. Keep it in sessionStorage and drop it from the address bar.
  var tokenFromHash = new URLSearchParams(window.location.hash.slice(1)).get('purchase_token');
  if (tokenFromHash && TOKEN.test(tokenFromHash)) writeStorage(tokenFromHash, TOKEN_KEY);
  if (tokenFromHash !== null && window.history.replaceState) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  var storedToken = readStorage(TOKEN_KEY);
  var purchaseToken = storedToken && TOKEN.test(storedToken) ? storedToken : null;
  if (!purchaseToken) shopSessionId = null;

  var root = document.querySelector('[data-buy-root]');
  if (!root) return;

  var backendUrl = (root.dataset.backendUrl || '').replace(/\/$/, '');
  var productId = root.dataset.productId;
  var productTitle = root.dataset.productTitle || 'item';
  var button = root.querySelector('[data-buy-button]');
  var message = root.querySelector('[data-buy-message]');
  var originalLabel = button.textContent;
  var isBuying = false;
  var isOwned = false;
  // A new id per purchase: the backend treats a repeated cart_id as the same order, so a retry
  // of a failed request keeps its id, but buying the same outfit again later needs a fresh one.
  var attemptId = newAttemptId();

  function newAttemptId() {
    return window.crypto && window.crypto.randomUUID
      ? window.crypto.randomUUID()
      : String(Date.now()) + Math.random().toString(16).slice(2);
  }

  function setMessage(text, kind) {
    message.textContent = text || '';
    message.classList.toggle('buy-message--error', kind === 'error');
    message.classList.toggle('buy-message--success', kind === 'success');
  }

  function updateButton() {
    button.disabled = isBuying || isOwned || !shopSessionId || root.dataset.available !== 'true';
    button.textContent = isBuying ? 'Buying...' : isOwned ? 'Equipped' : originalLabel;
  }

  function showCredits(credits) {
    document.querySelectorAll('[data-credits]').forEach(function (element) {
      element.textContent = credits;
    });
  }

  function notifyGame(credits, purchased) {
    var payload = { type: 'item-purchased', credits: credits, purchased: purchased };
    // The game may embed the store in an iframe (parent) or open it in a popup (opener).
    [window.parent !== window ? window.parent : null, window.opener].forEach(function (target) {
      if (!target) return;
      try {
        target.postMessage(payload, '*');
      } catch (error) {}
    });
  }

  function errorText(status, data) {
    if (status === 403) return 'This shop link is not valid any more. Open this shop from the game again.';
    if (status === 404) return 'Your game session ended. Open this shop from the game again.';
    if (status === 422 && data && data.errors) {
      var first = Object.keys(data.errors)[0];
      if (first && data.errors[first] && data.errors[first][0]) return data.errors[first][0];
    }
    return (data && data.message) || 'Could not complete the purchase.';
  }

  function buy() {
    if (isBuying || isOwned || !shopSessionId) return;
    isBuying = true;
    updateButton();
    setMessage('');

    fetch(backendUrl + '/api/shopify/cart/buy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        shop_session_id: shopSessionId,
        purchase_token: purchaseToken,
        // Stable while retrying one attempt, so a repeated request is not charged twice.
        cart_id: shopSessionId + ':' + productId + ':' + attemptId,
        items: [{ product_id: String(productId), quantity: 1 }],
      }),
    })
      .then(function (response) {
        return response
          .json()
          .catch(function () {
            return {};
          })
          .then(function (data) {
            return { status: response.status, ok: response.ok, data: data };
          });
      })
      .then(function (result) {
        if (result.ok) {
          showCredits(result.data.credits);
          setMessage('You bought ' + productTitle + '! Credits left: ' + result.data.credits, 'success');
          notifyGame(result.data.credits, result.data.purchased);
          isOwned = true;
          attemptId = newAttemptId();
          return;
        }
        var inUseMessages = ['You are already wearing this.', 'This pet is already with you.'];
        if (result.status === 422 && inUseMessages.indexOf(result.data.message) !== -1) {
          isOwned = true;
          setMessage(result.data.message.replace(/\.$/, ''), 'error');
          return;
        }
        setMessage(errorText(result.status, result.data), 'error');
      })
      .catch(function () {
        setMessage('Could not reach the game. Try again.', 'error');
      })
      .then(function () {
        isBuying = false;
        updateButton();
      });
  }

  button.addEventListener('click', buy);
  if (!shopSessionId) setMessage('Open this shop from the game to buy items.', 'error');
  updateButton();
})();
