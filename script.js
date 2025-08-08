document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('loginUsername').value;
  const password = document.getElementById('loginPassword').value;
  const response = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const data = await response.json();
  if (response.ok) {
    localStorage.setItem('token', data);
    fetchBars();
  } else {
    alert(data);
  }
});

document.getElementById('registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('registerUsername').value;
  const password = document.getElementById('registerPassword').value;
  const response = await fetch('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const data = await response.json();
  alert(data);
});

async function fetchBars() {
  const response = await fetch('/api/bars');
  const bars = await response.json();
  const barsList = document.getElementById('barsList');
  barsList.innerHTML = '';
  bars.forEach(bar => {
    const li = document.createElement('li');
    li.textContent = bar.name;
    barsList.appendChild(li);
  });
}

window.onload = () => {
  const token = localStorage.getItem('token');
  if (token) {
    fetchBars();
  }
};