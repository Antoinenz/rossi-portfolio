// What the forms on /admin do. Runs in the browser, without a build.
const canPasskey = 'PublicKeyCredential' in window;
const toText = (buffer) => btoa(String.fromCharCode(...new Uint8Array(buffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const toBytes = (text) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function ask(what, body = {}) {
  const answer = await fetch(`/admin/${what}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
    .catch(() => { throw new Error('The server can’t be reached. Check your connection and try again.'); });
  const data = await answer.json().catch(() => ({}));
  if (!answer.ok) throw new Error(data.error || 'Something broke on the server. Try again in a bit.');
  return data;
}

async function passkey(question) {
  try {
    return await question;
  } catch (error) {
    if (error.name === 'InvalidStateError') throw new Error('This device has a passkey for this page already.');
    if (error.name === 'NotAllowedError') throw new Error('The passkey was cancelled, or it took too long.');
    throw error;
  }
}

const twice = (fields) => {
  if (fields.password !== fields.again) throw new Error('The two passwords aren’t the same.');
};

/** Each gives back words to show, or nothing, which loads the page again. */
const does = {
  session: ({ password }) => ask('session', { password }),
  setup(fields) {
    twice(fields);
    return ask('setup', { code: fields.code, password: fields.password });
  },
  async passkey() {
    const { challenge, host } = await ask('passkey/challenge');
    const { id, response } = await passkey(navigator.credentials.get({ publicKey: { challenge: toBytes(challenge), rpId: host, userVerification: 'required' } }));
    await ask('passkey', {
      id,
      clientDataJSON: toText(response.clientDataJSON),
      authenticatorData: toText(response.authenticatorData),
      signature: toText(response.signature),
    });
  },
  leave: () => ask('leave'),
  async password(fields) {
    twice(fields);
    await ask('password', { now: fields.now, password: fields.password, passkeys: fields.passkeys });
    return fields.passkeys ? 'Your password was changed, and your passkeys are gone.' : 'Your password was changed.';
  },
  async add({ name, now }) {
    const { challenge, host, have } = await ask('passkeys/challenge', { now });
    const { id, response } = await passkey(navigator.credentials.create({
      publicKey: {
        challenge: toBytes(challenge),
        rp: { id: host, name: 'rossi.nz' },
        user: { id: new TextEncoder().encode('admin'), name: 'admin', displayName: 'rossi.nz admin' },
        pubKeyCredParams: [-7, -8, -257].map((alg) => ({ type: 'public-key', alg })),
        authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
        excludeCredentials: have.map((known) => ({ type: 'public-key', id: toBytes(known) })),
      },
    }));
    await ask('passkeys/add', {
      name,
      id,
      algorithm: response.getPublicKeyAlgorithm(),
      publicKey: toText(response.getPublicKey()),
      clientDataJSON: toText(response.clientDataJSON),
      authenticatorData: toText(response.getAuthenticatorData()),
    });
    return 'The passkey was added.';
  },
  async remove({ id, now }) {
    await ask('passkeys/remove', { id, now });
    return 'The passkey was removed.';
  },
};

/** Runs it with the buttons off. What happened stays on the page after it loads again. */
async function run(place, work) {
  const buttons = document.querySelectorAll('button');
  const said = place.querySelector('.said');
  const say = (words, wrong) => {
    if (!said) return wrong && alert(words);
    said.textContent = words;
    said.classList.toggle('wrong', !!wrong);
  };
  buttons.forEach((button) => { button.disabled = true; });
  say('');
  try {
    const words = await work();
    if (typeof words === 'string') sessionStorage.setItem('said', JSON.stringify([place.dataset.tell ?? place.dataset.do, words]));
    location.reload();
  } catch (error) {
    say(error.message, true);
    buttons.forEach((button) => { button.disabled = false; });
  }
}

document.querySelectorAll('form').forEach((form) =>
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    run(form, () => does[form.dataset.do](Object.fromEntries(new FormData(form))));
  }));
document.querySelectorAll('button[data-do]').forEach((button) => {
  if (button.dataset.do === 'passkey') button.hidden = !canPasskey;
  button.addEventListener('click', () => run(button.closest('form') ?? button.parentElement, does[button.dataset.do]));
});
document.querySelectorAll('button[data-show]').forEach((button) =>
  button.addEventListener('click', () => {
    document.querySelectorAll('form').forEach((form) => { form.hidden = form.dataset.do !== button.dataset.show; });
    document.querySelector('form:not([hidden]) input:not(.hide)').focus();
  }));
document.querySelectorAll('button[data-open]').forEach((button) =>
  button.addEventListener('click', () => {
    const form = document.getElementById(button.dataset.open);
    form.hidden = !form.hidden;
    button.setAttribute('aria-expanded', String(!form.hidden));
    button.textContent = form.hidden ? 'Remove' : 'Keep';
    button.setAttribute('aria-label', button.getAttribute('aria-label').replace(/^\w+/, button.textContent));
    if (!form.hidden) form.querySelector('input[type=password]').focus();
  }));

const [where, words] = JSON.parse(sessionStorage.getItem('said') ?? '[]');
sessionStorage.removeItem('said');
const said = where && document.querySelector(`form[data-do="${where}"] .said`);
if (said) said.textContent = words;
if (!canPasskey && document.querySelector('form[data-do=add]')) {
  const form = document.querySelector('form[data-do=add]');
  form.replaceChildren(Object.assign(document.createElement('p'), { className: 'soft', textContent: 'This browser can’t add passkeys here.' }));
}
