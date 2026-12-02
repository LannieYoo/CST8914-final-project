// Ottawa College Shop - plain JavaScript, no libraries.
// Parts: 1) views and navigation  2) show/hide  3) product filter
//        4) modal dialog           5) sign-up form

(function () {
  'use strict';

  var SITE = 'Ottawa College Shop';

  /* ---------- 1) Views and navigation ---------- */

  var VIEWS = {
    home: 'Home',
    products: 'Products',
    help: 'Help',
    signup: 'Sign up'
  };

  // Addresses are ?view=home, ?view=products, ?view=help and ?view=signup.
  // No address (or an unknown one) means Home.
  function routeFromUrl() {
    var view = new URLSearchParams(window.location.search).get('view');
    return Object.prototype.hasOwnProperty.call(VIEWS, view) ? view : 'home';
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

  // A link with data-route changes the view without loading a new page.
  // pushState adds the view to the browser history.
  function goTo(route) {
    if (dialog.open) {
      dialog.close();
    }
    if (route !== routeFromUrl()) {
      window.history.pushState({ view: route }, '', '?view=' + route);
    }
    showView(route, true);
  }

  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[data-route]');
    // Ctrl+click, Shift+click and middle click still open the view in a new tab or window.
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    goTo(link.getAttribute('data-route'));
  });

  // Browser Back and Forward.
  window.addEventListener('popstate', function () {
    // If Back or Forward is used while the dialog is open, close the dialog first.
    if (dialog.open) {
      dialog.close();
    }
    showView(routeFromUrl(), true);
  });

  // Skip link: move focus to the heading of the view on screen.
  document.getElementById('skip-link').addEventListener('click', function (event) {
    event.preventDefault();
    document.querySelector('.view:not([hidden]) h1').focus();
  });

  /* ---------- 2) Show/hide (questions on Help, optional field in the form) ---------- */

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
  var dialogImage = document.getElementById('dialog-image');
  var opener = null;

  Array.prototype.forEach.call(document.querySelectorAll('.details-button'), function (button) {
    button.addEventListener('click', function () {
      var item = DETAILS[button.getAttribute('data-product')];
      var cardImage = button.closest('.product').querySelector('img');
      opener = button;
      dialogTitle.textContent = item.name;
      // Lightbox: the same picture, larger, with the same alternative text.
      dialogImage.src = cardImage.getAttribute('src');
      dialogImage.alt = cardImage.alt;
      document.getElementById('dialog-text').textContent = item.text;
      document.getElementById('dialog-price').textContent = item.price;
      // showModal() makes the page behind inert, puts focus on the Close button
      // and lets Esc close the dialog.
      dialog.showModal();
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
  var errorAlert = document.getElementById('error-alert');
  var fieldStatus = document.getElementById('field-status');
  var formStatus = document.getElementById('form-status');
  var statusTimer = null;

  var FIELDS = [
    {
      id: 'full-name',
      label: 'Full name',
      check: function (value) {
        return value.trim() === '' ? 'Enter your full name.' : '';
      }
    },
    {
      id: 'email',
      label: 'Email address',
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
      label: 'Province or territory',
      check: function (value) {
        return value === '' ? 'Choose a province or territory.' : '';
      }
    }
  ];

  function setFieldError(id, message) {
    var input = document.getElementById(id);
    var error = document.getElementById(id + '-error');
    // aria-invalid always has a value, so an untouched field is never reported as invalid.
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      error.textContent = 'Error: ' + message;
      error.hidden = false;
    } else {
      input.setAttribute('aria-invalid', 'false');
      error.textContent = '';
      error.hidden = true;
    }
  }

  function clearSummary() {
    errorAlert.textContent = '';
    summary.classList.remove('has-errors');
  }

  // Check one field when the user changes it and leaves it.
  // The message shows under the field, and role="status" announces it.
  FIELDS.forEach(function (field) {
    document.getElementById(field.id).addEventListener('change', function () {
      var message = field.check(document.getElementById(field.id).value);
      setFieldError(field.id, message);

      // If this problem is fixed, take it out of the error summary.
      if (!message) {
        var oldItem = errorAlert.querySelector('li[data-for="' + field.id + '"]');
        if (oldItem) {
          oldItem.parentNode.removeChild(oldItem);
          if (!errorAlert.querySelector('li')) {
            clearSummary();
          }
        }
      }

      // Short wait: if the change came from pressing Enter, the form is submitted
      // and the error summary speaks instead.
      window.clearTimeout(statusTimer);
      statusTimer = window.setTimeout(function () {
        fieldStatus.textContent = message ? field.label + ': ' + message : '';
      }, 200);
    });
  });

  // Runs for the Create account button and for Enter inside a field.
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    window.clearTimeout(statusTimer);
    fieldStatus.textContent = '';
    formStatus.textContent = '';
    clearSummary();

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
      // The summary is inside role="alert", so a screen reader reads all of it.
      var title = document.createElement('h2');
      var errorList = document.createElement('ul');
      title.textContent = 'There is a problem';
      problems.forEach(function (problem) {
        var item = document.createElement('li');
        var link = document.createElement('a');
        item.setAttribute('data-for', problem.id);
        link.href = '#' + problem.id;
        link.textContent = problem.message;
        link.addEventListener('click', function (clickEvent) {
          clickEvent.preventDefault();
          document.getElementById(problem.id).focus();
        });
        item.appendChild(link);
        errorList.appendChild(item);
      });
      summary.classList.add('has-errors');
      errorAlert.appendChild(title);
      errorAlert.appendChild(errorList);
      summary.focus();
      return;
    }

    // Success: update the status region. Focus stays on the Create account button.
    var name = document.getElementById('full-name').value.trim();
    var toggle = form.querySelector('.form-toggle');
    form.reset();
    // Close the optional field again, so the form is back to its first state.
    toggle.setAttribute('aria-expanded', 'false');
    document.getElementById(toggle.getAttribute('aria-controls')).hidden = true;
    formStatus.textContent = 'Thank you, ' + name +
      '. Your account was created. This is a demo, so no data was saved.';
  });

  /* ---------- Start ---------- */

  // On page load focus is not moved, so the first Tab goes to the skip link.
  showView(routeFromUrl(), false);
}());
