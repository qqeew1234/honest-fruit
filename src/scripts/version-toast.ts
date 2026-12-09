/**
 * 배포 버전 폴링. /version.json은 빌드 시 생성되는 정적 파일이라
 * 탭을 보고 있을 때만 주기 확인하고, 숨겨지면 폴링을 멈춘다.
 */
const versionUrl = '/version.json';
let buildVersion: string | null = null;
let notified = false;
const showUpdateToast = () => {
  if (notified) return;
  notified = true;
  const toast = document.createElement('div');
  toast.className = 'update-toast';
  toast.setAttribute('role', 'status');
  const message = document.createElement('span');
  message.textContent = '새로운 데이터가 배포되었습니다.';
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = '새로고침';
  button.addEventListener('click', () => window.location.reload());
  const closeButton = document.createElement('button');
  closeButton.type = 'button';
  closeButton.className = 'toast-close';
  closeButton.textContent = '×';
  closeButton.setAttribute('aria-label', '업데이트 알림 닫기');
  closeButton.addEventListener('click', () => toast.remove());
  toast.append(message, button, closeButton);
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
};
const checkVersion = () =>
  fetch(versionUrl, { cache: 'no-store' })
    .then((res) => res.json())
    .then((data: { version?: unknown }) => {
      if (typeof data?.version !== 'string') return;
      if (buildVersion == null) buildVersion = data.version;
      else if (data.version !== buildVersion) showUpdateToast();
    })
    .catch(() => {});

let timer: number | undefined;
const startPolling = () => {
  if (timer === undefined) timer = window.setInterval(checkVersion, 60_000);
};
const stopPolling = () => {
  if (timer !== undefined) {
    window.clearInterval(timer);
    timer = undefined;
  }
};

checkVersion();
if (document.visibilityState === 'visible') startPolling();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    checkVersion();
    startPolling();
  } else {
    stopPolling();
  }
});
