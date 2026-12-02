// Harbour Lane Shop - plain JavaScript, no libraries.
// Parts: 1) views and navigation  2) show/hide  3) product filter
//        4) modal dialog           5) sign-up form

(function () {
  'use strict';

  var SITE = 'Harbour Lane Shop';

  /* ---------- 1) Views and navigation ---------- */

  var VIEWS = {
    home: 'Home',
    products: 'Products',
    signup: 'Sign up'
  };

  function routeFromHash() {
    var match = /^#\/([a-z]+)$/.exec(window.location.hash);
    return match && VIEWS[match[1]] ? match[1] : null;
  }

  function showView(route, moveFocus) {
    var sections = document.querySelectorAll('.view');
    var links = document.querySelectorAll('.nav-list a');
    var i;

    for (i = 0; i < sections.length; i++) {
      sections[i].hidden = sections[i].getAttribute('data-view') !== route;
    }
    for (i = 0; i < links.length; i++) {
      if (links[i].getAttribute('data-route') === route) {
        links[i].setAttribute('aria-current', 'page');
      } else {
        links[i].removeAttribute('aria-current');
      }
    }

    // Each view has its own page title.
    document.title = VIEWS[route] + ' - ' + SITE;

    // After a view change, focus goes to the heading of the new view,
    // so screen reader users hear where they are.
    if (moveFocus) {
      var heading = document.querySelector('#view-' + route + ' h1');
      heading.focus();
      window.scrollTo(0, 0);
    }
  }

  // Back and Forward change the hash, so this also handles browser history.
  window.addEventListener('hashchange', function () {
    var route = routeFromHash();
    if (route) {
      showView(route, true);
    } else if (window.location.hash === '') {
      showView('home', true);
    }
  });

  // Skip link: move focus to the heading of the view on screen, without changing the hash.
  document.getElementById('skip-link').addEventListener('click', function (event) {
    event.preventDefault();
    document.querySelector('.view:not([hidden]) h1').focus();
  });

  /* ---------- 2) Show/hide (FAQ) ---------- */

  var faqButtons = document.querySelectorAll('.faq-button');
  Array.prototype.forEach.call(faqButtons, function (button) {
    button.addEventListener('click', function () {
      var open = button.getAttribute('aria-expanded') === 'true';
      var panel = document.getElementById(button.getAttribute('aria-controls'));
      button.setAttribute('aria-expanded', open ? 'false' : 'true');
      panel.hidden = open;
    });
  });

  /* ---------- 3) Product filter (dynamic update) ---------- */

  var category = document.getElementById('category');
  var saleOnly = document.getElementById('sale-only');
  var resultCount = document.getElementById('result-count');
  var products = document.querySelectorAll('.product');

  function filterProducts() {
    var shown = 0;
    Array.prototype.forEach.call(products, function (item) {
      var matchCategory = category.value === 'all' ||
        item.getAttribute('data-category') === category.value;
      var matchSale = !saleOnly.checked || item.getAttribute('data-sale') === 'true';
      item.hidden = !(matchCategory && matchSale);
      if (!item.hidden) {
        shown++;
      }
    });

    // role="status" announces this text. Focus stays on the filter.
    if (shown === 0) {
      resultCount.textContent = 'No products match your filters.';
    } else if (shown === 1) {
      resultCount.textContent = '1 product shown.';
    } else {
      resultCount.textContent = shown + ' products shown.';
    }
  }

  category.addEventListener('change', filterProducts);
  saleOnly.addEventListener('change', filterProducts);

  /* ---------- 4) Modal dialog (product details) ---------- */

  var DETAILS = {
    mug: {
      name: 'Ceramic mug',
      text: 'Holds 350 ml. Safe for the dishwasher and the microwave.',
      price: 'Price: $14.00'
    },
    bottle: {
      name: 'Steel water bottle',
      text: 'Holds 600 ml. Keeps drinks cold for 12 hours.',
      price: 'Price: $22.00 (on sale)'
    },
    notebook: {
      name: 'Lined notebook',
      text: '120 lined pages. Size A5 with an elastic band.',
      price: 'Price: $9.00'
    },
    pens: {
      name: 'Pen set',
      text: 'Three ballpoint pens: blue, black and red.',
      price: 'Price: $6.00 (on sale)'
    },
    tote: {
      name: 'Canvas tote bag',
      text: 'Strong cotton canvas. Carries up to 10 kg.',
      price: 'Price: $18.00'
    },
    backpack: {
      name: 'Day backpack',
      text: '20 litres. Has a padded sleeve for a 15 inch laptop.',
      price: 'Price: $45.00 (on sale)'
    }
  };

  var dialog = document.getElementById('product-dialog');
  var dialogTitle = document.getElementById('dialog-title');
  var opener = null;

  Array.prototype.forEach.call(document.querySelectorAll('.details-button'), function (button) {
    button.addEventListener('click', function () {
      var item = DETAILS[button.getAttribute('data-product')];
      opener = button;
      dialogTitle.textContent = item.name;
      document.getElementById('dialog-text').textContent = item.text;
      document.getElementById('dialog-price').textContent = item.price;
      // showModal() keeps focus inside the dialog and lets Esc close it.
      dialog.showModal();
      dialogTitle.focus();
    });
  });

  document.getElementById('dialog-close').addEventListener('click', function () {
    dialog.close();
  });

  // Tab and Shift+Tab stay inside the dialog. The Close button is the only control in it.
  dialog.addEventListener('keydown', function (event) {
    if (event.key === 'Tab') {
      event.preventDefault();
      document.getElementById('dialog-close').focus();
    }
  });

  // Runs for the Close button and for Esc: focus goes back to the button that opened it.
  dialog.addEventListener('close', function () {
    if (opener) {
      opener.focus();
      opener = null;
    }
  });

  /* ---------- 5) Sign-up form ---------- */

  var form = document.getElementById('signup-form');
  var summary = document.getElementById('error-summary');
  var errorList = document.getElementById('error-list');
  var success = document.getElementById('form-success');

  var FIELDS = [
    {
      id: 'full-name',
      check: function (value) {
        return value.trim() === '' ? 'Enter your full name.' : '';
      }
    },
    {
      id: 'email',
      check: function (value) {
        if (value.trim() === '') {
          return 'Enter your email address.';
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
          return 'Enter an email address in the right format, like name@example.com.';
        }
        return '';
      }
    },
    {
      id: 'province',
      check: function (value) {
        return value === '' ? 'Choose a province or territory.' : '';
      }
    }
  ];

  function setFieldError(id, message) {
    var input = document.getElementById(id);
    var error = document.getElementById(id + '-error');
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      error.textContent = 'Error: ' + message;
      error.hidden = false;
    } else {
      input.removeAttribute('aria-invalid');
      error.textContent = '';
      error.hidden = true;
    }
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    success.hidden = true;
    errorList.textContent = '';

    var problems = [];
    FIELDS.forEach(function (field) {
      var message = field.check(document.getElementById(field.id).value);
      setFieldError(field.id, message);
      if (message) {
        problems.push({ id: field.id, message: message });
      }
    });

    if (problems.length > 0) {
      // Error summary: one link per problem. The link moves focus to the field.
      problems.forEach(function (problem) {
        var item = document.createElement('li');
        var link = document.createElement('a');
        link.href = '#' + problem.id;
        link.textContent = problem.message;
        link.addEventListener('click', function (clickEvent) {
          clickEvent.preventDefault();
          document.getElementById(problem.id).focus();
        });
        item.appendChild(link);
        errorList.appendChild(item);
      });
      document.getElementById('error-summary-title').textContent =
        problems.length === 1 ? 'There is 1 problem' : 'There are ' + problems.length + ' problems';
      summary.hidden = false;
      summary.focus();
      return;
    }

    // Success: show the message and move focus to it.
    var name = document.getElementById('full-name').value.trim();
    summary.hidden = true;
    document.getElementById('success-text').textContent =
      'Your account was created, ' + name + '. This is a demo, so no data was saved.';
    form.reset();
    success.hidden = false;
    success.focus();
  });

  /* ---------- Start ---------- */

  // The first address always has a view name, so Back returns to a real view.
  if (!routeFromHash()) {
    window.history.replaceState(null, '', '#/home');
  }
  showView(routeFromHash(), false);
}());
