(function () {
  var STORAGE_KEY = 'meoportfolious_shop_session_id';
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  var modal = document.getElementById('cart-modal');

  if (!modal) {
    return;
  }

  var backendUrl = (modal.dataset.backendUrl || '').replace(/\/$/, '');
  var coinUrl = modal.dataset.coinUrl;
  var itemsList = modal.querySelector('[data-cart-items]');
  var emptyMessage = modal.querySelector('[data-cart-empty]');
  var totalElement = modal.querySelector('[data-cart-total]');
  var totalRow = modal.querySelector('[data-cart-total-row]');
  var messageElement = modal.querySelector('[data-cart-message]');
  var buyButton = modal.querySelector('[data-cart-buy]');
  var cart = null;
  var isBuying = false;

  function readStorage() {
    try {
      return sessionStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  function writeStorage(value) {
    try {
      sessionStorage.setItem(STORAGE_KEY, value);
    } catch (error) {}
  }

  var shopSessionIdFromUrl = new URLSearchParams(window.location.search).get('shop_session_id');

  if (shopSessionIdFromUrl && UUID.test(shopSessionIdFromUrl)) {
    writeStorage(shopSessionIdFromUrl);
  }

  var shopSessionId = readStorage();

  function createElement(tag, className, text) {
    var element = document.createElement(tag);

    if (className) {
      element.className = className;
    }

    if (text !== undefined) {
      element.textContent = text;
    }

    return element;
  }

  function createPrice(coins) {
    var price = createElement('span', 'cart-modal__price');
    var coin = createElement('img', 'cart-modal__coin');

    coin.src = coinUrl;
    coin.alt = '';
    coin.width = 16;
    coin.height = 16;
    price.appendChild(coin);
    price.appendChild(createElement('span', '', String(coins)));

    return price;
  }

  function setMessage(text, isError) {
    messageElement.textContent = text || '';
    messageElement.classList.toggle('cart-modal__message--error', Boolean(isError));
  }

  function render() {
    var items = cart ? cart.items : [];

    document.querySelectorAll('[data-cart-count]').forEach(function (element) {
      element.textContent = cart ? cart.item_count : 0;
    });

    itemsList.textContent = '';

    items.forEach(function (item, index) {
      var row = createElement('li', 'cart-modal__item');
      var remove = createElement('button', 'cart-modal__remove', '×');

      if (item.image) {
        var image = createElement('img', 'cart-modal__image');

        image.src = item.image;
        image.alt = '';
        image.width = 48;
        image.height = 48;
        row.appendChild(image);
      } else {
        row.appendChild(createElement('span', 'cart-modal__image'));
      }

      row.appendChild(createElement('span', 'cart-modal__name', item.product_title));
      row.appendChild(createPrice(item.final_line_price));

      remove.type = 'button';
      remove.setAttribute('aria-label', 'Remove ' + item.product_title);
      remove.addEventListener('click', function () {
        removeItem(index + 1);
      });
      row.appendChild(remove);

      itemsList.appendChild(row);
    });

    emptyMessage.hidden = items.length > 0;
    totalRow.hidden = items.length === 0;
    totalElement.textContent = cart ? cart.total_price : 0;
    buyButton.disabled = isBuying || items.length === 0 || !shopSessionId;
  }

  function refresh() {
    return fetch('/cart.js', { headers: { Accept: 'application/json' } })
      .then(function (response) {
        return response.json();
      })
      .then(function (data) {
        cart = data;
        render();
      });
  }

  function openModal() {
    if (!modal.open) {
      modal.showModal();
    }
  }

  function showCart() {
    setMessage(shopSessionId ? '' : 'Open this shop from the game to buy.', !shopSessionId);

    return refresh().then(openModal);
  }

  function addToCart(variantId) {
    var alreadyInCart = cart && cart.items.some(function (item) {
      return String(item.variant_id) === String(variantId);
    });

    if (alreadyInCart) {
      showCart().then(function () {
        setMessage('Already in your cart.');
      });

      return;
    }

    fetch('/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ id: Number(variantId), quantity: 1 }),
    })
      .then(function (response) {
        return response.json().then(function (data) {
          return { ok: response.ok, data: data };
        });
      })
      .then(function (result) {
        return showCart().then(function () {
          if (!result.ok) {
            setMessage(result.data.description || 'Could not add this item.', true);
          }
        });
      })
      .catch(function () {
        setMessage('Could not add this item.', true);
        openModal();
      });
  }

  function removeItem(line) {
    fetch('/cart/change.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ line: line, quantity: 0 }),
    })
      .then(function (response) {
        return response.json();
      })
      .then(function (data) {
        cart = data;
        setMessage('');
        render();
      });
  }

  function buy() {
    if (!cart || cart.items.length === 0 || !shopSessionId || isBuying) {
      return;
    }

    isBuying = true;
    render();
    setMessage('Buying...');

    fetch(backendUrl + '/api/shopify/cart/buy', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
      body: JSON.stringify({
        shop_session_id: shopSessionId,
        cart_id: cart.token,
        items: cart.items.map(function (item) {
          return { product_id: item.product_id, quantity: item.quantity };
        }),
      }),
    })
      .then(function (response) {
        return response
          .json()
          .catch(function () {
            return {};
          })
          .then(function (data) {
            return { ok: response.ok, data: data };
          });
      })
      .then(function (result) {
        if (!result.ok) {
          setMessage(result.data.message || 'Could not complete the purchase.', true);

          return;
        }

        return fetch('/cart/clear.js', { method: 'POST', headers: { Accept: 'application/json' } })
          .then(refresh)
          .then(function () {
            setMessage('Purchased! Your new outfit is in the game.');
            setTimeout(function () {
              window.close();
            }, 1500);
          });
      })
      .catch(function () {
        setMessage('Could not reach the game. Try again.', true);
      })
      .then(function () {
        isBuying = false;
        render();
      });
  }

  document.addEventListener('submit', function (event) {
    var form = event.target.closest('form[data-cart-add]');

    if (!form) {
      return;
    }

    event.preventDefault();
    addToCart(new FormData(form).get('id'));
  });

  document.addEventListener('click', function (event) {
    if (event.target.closest('[data-open-cart]')) {
      showCart();
    }
  });

  modal.querySelector('[data-close-cart]').addEventListener('click', function () {
    modal.close();
  });

  modal.addEventListener('click', function (event) {
    if (event.target === modal) {
      modal.close();
    }
  });

  buyButton.addEventListener('click', buy);

  refresh();
})();
