import { language, LANGUAGE_STORAGE_KEY } from './config';

export const Language = () => {
    const chinese = language === 'zh-CN';
    const toggle = () => {
        if (!window.confirm(chinese ? '切换为英文将刷新页面。请先保存未提交的更改。是否继续？' : 'Switching to Chinese reloads the page. Save any pending changes first. Continue?')) return;
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, chinese ? 'en' : 'zh-CN');
        window.location.reload();
    };
    return (
        <button type="button" onClick={toggle} title={chinese ? '切换到英文' : 'Switch to Simplified Chinese'}
            style={{display:'inline-flex',alignItems:'center',gap:6,padding:'5px 10px',fontSize:13,lineHeight:'18px',borderRadius:16,border:'1px solid #8595a5',background:'var(--spectrum-global-color-gray-100)',color:'var(--spectrum-global-color-gray-900)',cursor:'pointer',whiteSpace:'nowrap'}}>
            <svg aria-hidden="true" width="15" height="15" viewBox="0 0 20 20" stroke="currentColor" fill="none" strokeWidth="1.4">
                <circle cx="10" cy="10" r="8.5"/><ellipse cx="10" cy="10" rx="4" ry="8.5"/><path d="M2 10h16"/>
            </svg>
            {chinese ? 'English' : '简体中文'}
        </button>
    );
};
