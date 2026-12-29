import { useState, type ComponentProps } from 'react';
import AES from 'crypto-js/aes';
import Hmac from 'crypto-js/hmac-sha256';
import Sha from 'crypto-js/sha256';
import Utf8 from 'crypto-js/enc-utf8';

/** Same format as the old page: 64 hex digits of HMAC, then the encrypted HTML. */
export default function UnlockForm({ payload }: { payload: string }) {
  const [html, setHtml] = useState('');
  const [wrong, setWrong] = useState(false);
  if (html) return <div dangerouslySetInnerHTML={{ __html: html }} />;
  const submit: ComponentProps<'form'>['onSubmit'] = (e) => {
    e.preventDefault();
    const pass = String(new FormData(e.currentTarget).get('pass'));
    const mac = payload.slice(0, 64), text = payload.slice(64);
    if (Hmac(text, Sha(pass).toString()).toString() !== mac) return setWrong(true);
    setHtml(AES.decrypt(text, pass).toString(Utf8));
  };
  return (
    <form onSubmit={submit} style={{ font: '16px/1.5 var(--font-sans)' }}>
      <label htmlFor="pass" style={{ display: 'block', marginBottom: 8 }}>This page is locked. Enter the password to read it.</label>
      <div className="row">
        <input className="field" id="pass" name="pass" type="password" required autoComplete="off" aria-describedby="pass-msg" onChange={() => setWrong(false)} />
        <button className="btn primary">Unlock</button>
      </div>
      <p id="pass-msg" role="alert" style={{ marginTop: 10 }}>{wrong ? 'That password does not open this page. Check it and try again.' : ''}</p>
    </form>
  );
}
