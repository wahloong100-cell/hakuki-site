/**
 * Hakuki Booking — front-end logic.
 * Live price estimate + submission. Works in two modes:
 *   • WordPress: window.HKB has ajaxurl + nonce  → submits via admin-ajax.
 *   • Static demo: window.HKB.demo === true       → shows a local confirmation.
 */
(function () {
	'use strict';

	var HKB = window.HKB || {};
	var cfg = HKB.config;
	if (!cfg) { return; }

	var money = function (n) {
		return (cfg.currency || '¥') + Number(n || 0).toLocaleString('en-US');
	};

	document.querySelectorAll('form[data-hkb]').forEach(function (form) {
		var out = {
			vehicle: form.querySelector('[data-hkb-out="vehicle"]'),
			duration: form.querySelector('[data-hkb-out="duration"]'),
			addons: form.querySelector('[data-hkb-out="addons"]'),
			total: form.querySelector('[data-hkb-out="total"]')
		};
		var result = form.querySelector('[data-hkb-result]');
		var submit = form.querySelector('.hkb-submit');

		function calc() {
			var vehicle = (form.querySelector('input[name="vehicle"]:checked') || {}).value || '';
			var duration = (form.querySelector('input[name="duration"]:checked') || {}).value || '';
			var base = 0;
			if (vehicle && duration && cfg.prices[vehicle]) {
				base = cfg.prices[vehicle][duration] || 0;
			}
			var extras = 0, addonLabels = [];
			form.querySelectorAll('input[name="addons[]"]:checked').forEach(function (cb) {
				var a = cfg.addons[cb.value];
				if (a) { extras += a.price; addonLabels.push(a.label); }
			});
			var total = base + extras;

			if (out.vehicle) out.vehicle.textContent = vehicle ? cfg.vehicles[vehicle] : '—';
			if (out.duration) out.duration.textContent = duration ? cfg.durations[duration] : '—';
			if (out.addons) out.addons.textContent = addonLabels.length ? addonLabels.length + ' selected' : '—';
			if (out.total) out.total.textContent = money(total);
			return { vehicle: vehicle, duration: duration, total: total };
		}

		form.addEventListener('change', calc);
		form.addEventListener('input', calc);
		calc();

		function showResult(ok, html) {
			if (!result) return;
			result.hidden = false;
			result.className = 'hkb-result ' + (ok ? 'is-ok' : 'is-err');
			result.innerHTML = html;
			result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
		}

		form.addEventListener('submit', function (e) {
			e.preventDefault();
			var state = calc();

			// Minimal client validation.
			if (!state.vehicle || !state.duration) { showResult(false, 'Please choose a camper and a trip length.'); return; }
			var email = form.querySelector('input[name="email"]');
			var name = form.querySelector('input[name="name"]');
			var date = form.querySelector('input[name="pickup_date"]');
			if (name && !name.value.trim()) { showResult(false, 'Please enter your name.'); return; }
			if (email && !email.checkValidity()) { showResult(false, 'Please enter a valid email address.'); return; }
			if (date && !date.value) { showResult(false, 'Please choose a pick-up date.'); return; }

			// Demo mode (static preview): no server round-trip.
			if (HKB.demo || !HKB.ajaxurl) {
				showResult(true,
					'<strong>Request received (demo preview)</strong>' +
					cfg.vehicles[state.vehicle] + ' · ' + cfg.durations[state.duration] +
					'<br>Estimated total: ' + money(state.total) +
					'<br><em>In WordPress this saves a Booking record and emails you.</em>');
				form.reset(); calc();
				return;
			}

			// WordPress mode.
			var data = new FormData(form);
			data.append('action', 'hk_submit_booking');
			data.append('nonce', HKB.nonce);
			submit.classList.add('is-loading');
			submit.textContent = 'Sending…';

			fetch(HKB.ajaxurl, { method: 'POST', body: data, credentials: 'same-origin' })
				.then(function (r) { return r.json(); })
				.then(function (res) {
					submit.classList.remove('is-loading');
					submit.textContent = 'Request to book';
					if (res && res.success) {
						var s = res.data.summary || {};
						showResult(true, '<strong>' + res.data.message + '</strong>' +
							(s.vehicle ? (s.vehicle + ' · ' + s.duration + ' · ' + s.pickup + '<br>Estimate: ' + s.estimate) : ''));
						form.reset(); calc();
					} else {
						showResult(false, (res && res.data && res.data.message) || 'Something went wrong. Please email us.');
					}
				})
				.catch(function () {
					submit.classList.remove('is-loading');
					submit.textContent = 'Request to book';
					showResult(false, 'Network error. Please email us instead.');
				});
		});
	});
})();
