import { renderGreeting } from './components/Greeting';

const greetingEl = document.getElementById('greeting');
if (!greetingEl) {
  throw new Error('Greeting element "#greeting" was not found in the page.');
}
renderGreeting(greetingEl);
