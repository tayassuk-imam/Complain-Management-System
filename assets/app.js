/* ResolveDesk role-based static prototype. Demo-only: no secure server authentication. */
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const DEMO_ACCOUNTS = {
    admin:   { email: 'admin@resolvedesk.com', password: 'Admin123', name: 'Alex Morgan', role: 'admin', label: 'Administrator' },
    manager: { email: 'manager@resolvedesk.com', password: 'Manager123', name: 'Jordan Lee', role: 'manager', label: 'Department Manager' },
    staff:   { email: 'staff@resolvedesk.com', password: 'Staff123', name: 'Taylor Reed', role: 'staff', label: 'Support Staff' },
    user:    { email: 'user@resolvedesk.com', password: 'User123', name: 'Demo User', role: 'user', label: 'User' }
  };
  const sampleComplaints = [
    {id:'RD-1024',title:'Internet connectivity issue',category:'Technical',date:'08 Dec 2026',priority:'High',status:'In Progress',owner:'Taylor Reed'},
    {id:'RD-1023',title:'Classroom projector not working',category:'Facilities',date:'06 Dec 2026',priority:'Medium',status:'Resolved',owner:'Taylor Reed'},
    {id:'RD-1022',title:'Library access request',category:'Service',date:'04 Dec 2026',priority:'Low',status:'Pending',owner:'Unassigned'},
    {id:'RD-1021',title:'Student portal login issue',category:'Technical',date:'03 Dec 2026',priority:'High',status:'In Progress',owner:'Taylor Reed'},
    {id:'RD-1020',title:'Request for classroom maintenance',category:'Facilities',date:'02 Dec 2026',priority:'Medium',status:'Pending',owner:'Unassigned'}
  ];
  const getComplaints = () => { try { return JSON.parse(localStorage.getItem('rd_demo_complaints') || '[]'); } catch { return []; } };
  const setComplaints = items => localStorage.setItem('rd_demo_complaints', JSON.stringify(items));
  const getSession = () => { try { return JSON.parse(sessionStorage.getItem('rd_demo_session') || 'null'); } catch { return null; } };
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  // Role login
  const loginForm = $('#roleLoginForm');
  if (loginForm) loginForm.addEventListener('submit', event => {
    event.preventDefault();
    const role = $('#role').value;
    const email = $('#email').value.trim().toLowerCase();
    const password = $('#password').value;
    const account = DEMO_ACCOUNTS[role];
    if (!account || email !== account.email || password !== account.password) {
      $('#loginError').classList.add('show'); return;
    }
    sessionStorage.setItem('rd_demo_session', JSON.stringify({name:account.name,email:account.email,role:account.role,label:account.label}));
    location.href = 'dashboard.html';
  });
  $('#role')?.addEventListener('change', () => $('#loginError')?.classList.remove('show'));

  // Registration is a local front-end demonstration.
  $('[data-demo-register]')?.addEventListener('submit', event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const profile = {name:form.get('name'),email:form.get('email'),role:'user',label:'User'};
    sessionStorage.setItem('rd_demo_session', JSON.stringify(profile));
    location.href = 'dashboard.html';
  });

  // Complaint submission
  $('[data-complaint-form]')?.addEventListener('submit', event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const items = getComplaints();
    items.unshift({id:'RD-' + Date.now().toString().slice(-6),title:form.get('title'),category:form.get('category'),priority:form.get('priority'),description:form.get('description'),date:new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}),status:'Pending',owner:'Unassigned'});
    setComplaints(items);
    alert('Your demo complaint has been saved in this browser.');
    location.href = 'dashboard.html';
  });

  // Role-specific workspace with working in-page navigation and editable profile.
  const nav = $('#sideNav');
  if (nav) {
    let session = getSession();
    if (!session) { location.replace('login.html'); return; }
    const role = session.role || 'user';
    const roleConfig = {
      user: {title:'My dashboard',subtitle:'Track your submitted concerns',welcome:'Your concerns matter.',desc:'Follow your requests and stay up to date with every response.',mark:'♙',table:'My complaints',tableDesc:'Your recent submissions and their status',stats:[['▤','3','My complaints','violet'],['◷','1','In progress','amber'],['✓','1','Resolved','green'],['●','1','Pending','blue']],nav:[['▦','Overview','overview'],['＋','New complaint','new'],['▤','My complaints','complaints'],['♙','My profile','profile']]},
      admin: {title:'Admin control center',subtitle:'Platform-wide operations overview',welcome:'Welcome to your control center.',desc:'A complete overview of complaints, people and service performance.',mark:'◈',table:'All complaints',tableDesc:'Monitor every request across the platform',stats:[['▤','12','Total complaints','violet'],['◷','4','In progress','amber'],['✓','6','Resolved','green'],['●','2','Pending review','blue']],nav:[['▦','Overview','overview'],['▤','All complaints','complaints'],['♙','User management','users'],['⚙','System settings','settings'],['♙','My profile','profile']]},
      manager: {title:'Manager workspace',subtitle:'Team workload and complaint assignments',welcome:'Keep the team moving forward.',desc:'Review incoming complaints, prioritize work and coordinate your staff.',mark:'▣',table:'Team complaints',tableDesc:'Requests requiring review and team follow-up',stats:[['▤','12','Team complaints','violet'],['◷','4','In progress','amber'],['✓','6','Resolved','green'],['●','2','Awaiting assignment','blue']],nav:[['▦','Overview','overview'],['▤','Review complaints','complaints'],['♙','Staff assignments','assignments'],['◷','Workload','workload'],['♙','My profile','profile']]},
      staff: {title:'Staff workspace',subtitle:'Your assigned service requests',welcome:'Ready to make a difference?',desc:'Focus on assigned complaints and keep requesters informed.',mark:'⚙',table:'Assigned complaints',tableDesc:'Requests currently assigned to your team',stats:[['▤','5','Assigned to me','violet'],['◷','2','In progress','amber'],['✓','2','Resolved','green'],['●','1','Waiting','blue']],nav:[['▦','Overview','overview'],['▤','Assigned complaints','complaints'],['✓','Completed work','completed'],['♙','My profile','profile']]}
    };
    const config = roleConfig[role] || roleConfig.user;
    const updateProfileUI = () => {
      $('#userName').textContent = session.name || 'Demo User';
      $('#userRole').textContent = session.label || 'User workspace';
      $('#userAvatar').textContent = (session.name || 'D').charAt(0).toUpperCase();
      $('#sideName').textContent = session.name || 'Demo User';
      $('#sideRole').textContent = session.label || 'User';
      $('#sideAvatar').textContent = (session.name || 'D').charAt(0).toUpperCase();
    };
    updateProfileUI();
    $('#topSubtitle').textContent = config.subtitle;
    $('#roleChip').textContent = session.label || role;
    $('#welcomeTitle').textContent = config.welcome;
    $('#welcomeText').textContent = config.desc;
    $('#welcomeMark').textContent = config.mark;
    $('#pageTitle').textContent = config.title;
    $('#pageDescription').textContent = config.subtitle;
    $('#tableTitle').textContent = config.table;
    $('#tableDescription').textContent = config.tableDesc;
    if (role !== 'user') $('#newComplaintBtn').style.display = 'none';
    nav.innerHTML = config.nav.map((item,i)=>`<a class="side-link ${i===0?'active':''}" href="#" data-view="${item[2]}"><span>${item[0]}</span>${item[1]}</a>`).join('');
    $('#statsGrid').innerHTML = config.stats.map(item=>`<article class="stat-card"><span class="stat-icon ${item[3]}">${item[0]}</span><div><strong>${item[1]}</strong><small>${item[2]}</small></div></article>`).join('');

    const ownItems = getComplaints();
    let rows = [...sampleComplaints, ...ownItems];
    if (role === 'user') rows = rows.slice(0,3).concat(ownItems);
    if (role === 'staff') rows = rows.filter(item => item.owner === 'Taylor Reed' || ownItems.includes(item));
    const tableHTML = (items) => `<div class="table-wrap"><table><thead><tr><th>COMPLAINT</th><th>CATEGORY</th><th>SUBMITTED</th><th>PRIORITY</th><th>STATUS</th></tr></thead><tbody>${items.length ? items.map(item=>`<tr><td><strong>${escapeHTML(item.title)}</strong><div class="subtle">#${escapeHTML(item.id)}</div></td><td>${escapeHTML(item.category)}</td><td>${escapeHTML(item.date)}</td><td>${escapeHTML(item.priority || 'Medium')}</td><td><span class="badge ${item.status==='Resolved'?'success':item.status==='In Progress'?'info':'warning'}">${escapeHTML(item.status)}</span></td></tr>`).join('') : '<tr><td class="empty" colspan="5">No records found.</td></tr>'}</tbody></table></div>`;
    const content = $('.dashboard-content');
    const banner = $('.welcome-banner');
    const pageHeading = $('.page-heading');
    const stats = $('#statsGrid');
    const sectionHead = $('.section-head');
    const complaintTable = $('#complaintTable')?.closest('.table-wrap');
    const quickActions = $('#quickActions');
    const demoNote = $('.demo-note');
    const showBase = () => {
      banner.style.display=''; pageHeading.style.display=''; stats.style.display='';
      sectionHead.style.display=''; complaintTable.style.display=''; quickActions.style.display=''; demoNote.style.display='';
    };
    const setView = (view) => {
      nav.querySelectorAll('.side-link').forEach(a=>a.classList.toggle('active',a.dataset.view===view));
      if (view === 'new') { location.href='submit-complaint.html'; return; }
      showBase();
      const renderCustom = (title,desc,body) => {
        banner.style.display='none'; pageHeading.style.display='none'; stats.style.display='none';
        sectionHead.style.display='none'; complaintTable.style.display='none'; quickActions.style.display='none'; demoNote.style.display='none';
        let panel=$('#customView'); if(!panel){panel=document.createElement('section');panel.id='customView';content.insertBefore(panel,demoNote);}
        panel.style.display='block';panel.innerHTML=`<div class="page-heading"><h1>${title}</h1><p>${desc}</p></div>${body}`;
      };
      $('#customView')?.remove();
      if (view==='overview') { $('#pageTitle').textContent=config.title; $('#pageDescription').textContent=config.subtitle; return; }
      if (view==='complaints') {
        renderCustom(role==='user'?'My complaints':role==='staff'?'Assigned complaints':'All complaints','Search, review and monitor complaint records.',`<div class="toolbar" style="margin-bottom:16px"><input id="viewSearch" type="search" placeholder="Search complaints…" style="padding:11px;border:1px solid #e7eaf1;border-radius:9px;width:min(100%,300px)"></div><div id="viewTable">${tableHTML(rows)}</div>`);
        $('#viewSearch').addEventListener('input',e=>{const q=e.target.value.toLowerCase();$('#viewTable').innerHTML=tableHTML(rows.filter(x=>`${x.title} ${x.category} ${x.status} ${x.id}`.toLowerCase().includes(q)));}); return;
      }
      if (view==='users') {
        renderCustom('User management','Review the demo accounts available in this static prototype.',`<div class="management-grid">${Object.values(DEMO_ACCOUNTS).map(u=>`<article class="management-card"><b>${escapeHTML(u.name)}</b><p>${escapeHTML(u.email)}</p><p style="margin-top:7px">${escapeHTML(u.label)}</p><span class="badge success">Demo account</span></article>`).join('')}</div>`); return;
      }
      if (view==='assignments') {
        renderCustom('Staff assignments','Demo assignment overview for the service team.',`<div class="management-grid"><article class="management-card"><b>Internet connectivity issue</b><p>Assigned to Taylor Reed · High priority</p><span class="badge info">In Progress</span></article><article class="management-card"><b>Classroom projector not working</b><p>Assigned to Taylor Reed · Medium priority</p><span class="badge success">Resolved</span></article><article class="management-card"><b>Library access request</b><p>Currently unassigned · Low priority</p><span class="badge warning">Pending</span></article></div>`); return;
      }
      if (view==='workload') {
        renderCustom('Team workload','Sample workload distribution across the support team.',`<div class="management-grid"><article class="management-card"><b>Taylor Reed</b><p>3 assigned requests</p><span class="badge info">2 active · 1 resolved</span></article><article class="management-card"><b>Unassigned queue</b><p>2 requests awaiting ownership</p><span class="badge warning">Needs attention</span></article></div>`); return;
      }
      if (view==='completed') {
        renderCustom('Completed work','Resolved requests assigned to your team.',tableHTML(rows.filter(x=>x.status==='Resolved'))); return;
      }
      if (view==='settings') {
        renderCustom('System settings','Demo preferences for this browser session.',`<div class="panel"><h3>Workspace preferences</h3><p class="view-intro">ResolveDesk is running as a static demo. Settings below are informational and do not change a server configuration.</p><label style="display:flex;gap:10px;align-items:center;margin:15px 0"><input type="checkbox" checked disabled> Enable complaint notifications (demo)</label><label style="display:flex;gap:10px;align-items:center"><input type="checkbox" checked disabled> Show dashboard statistics</label></div>`); return;
      }
      if (view==='profile') { openProfile(); return; }
    };
    nav.addEventListener('click',e=>{const link=e.target.closest('[data-view]');if(!link)return;e.preventDefault();setView(link.dataset.view);});
    $('#quickActions').innerHTML = config.nav.filter(x=>x[2]!=='overview'&&x[2]!=='profile').slice(0,3).map(item=>`<a class="quick-card" href="#" data-view="${item[2]}"><span class="q-icon">${item[0]}</span><span><b>${item[1]}</b><small>Open ${item[1].toLowerCase()}</small></span></a>`).join('');
    $('#quickActions').addEventListener('click',e=>{const a=e.target.closest('[data-view]');if(a){e.preventDefault();setView(a.dataset.view);}});
    const renderRows = filter => {
      const filtered = rows.filter(item => `${item.title} ${item.category} ${item.status} ${item.id}`.toLowerCase().includes(filter.toLowerCase()));
      $('#complaintRows').innerHTML = filtered.length ? filtered.map(item=>`<tr><td><strong>${escapeHTML(item.title)}</strong><div class="subtle">#${escapeHTML(item.id)}</div></td><td>${escapeHTML(item.category)}</td><td>${escapeHTML(item.date)}</td><td>${escapeHTML(item.priority || 'Medium')}</td><td><span class="badge ${item.status==='Resolved'?'success':item.status==='In Progress'?'info':'warning'}">${escapeHTML(item.status)}</span></td></tr>`).join('') : '<tr><td class="empty" colspan="5">No matching complaints found.</td></tr>';
    };
    renderRows('');
    $('#searchComplaints')?.addEventListener('input',event=>renderRows(event.target.value));
    const modal=$('#profileModal');
    function openProfile(){ $('#profileName').value=session.name||'';$('#profileEmail').value=session.email||'';$('#profileRole').value=session.label||role;modal.classList.add('open');modal.setAttribute('aria-hidden','false');}
    $('#editProfileBtn')?.addEventListener('click',openProfile);
    $('#userAvatar')?.parentElement?.addEventListener('click',openProfile);
    $('#closeProfile')?.addEventListener('click',()=>modal.classList.remove('open'));
    $('#cancelProfile')?.addEventListener('click',()=>modal.classList.remove('open'));
    modal?.addEventListener('click',e=>{if(e.target===modal)modal.classList.remove('open');});
    $('#profileForm')?.addEventListener('submit',e=>{e.preventDefault();session.name=$('#profileName').value.trim();session.email=$('#profileEmail').value.trim();sessionStorage.setItem('rd_demo_session',JSON.stringify(session));updateProfileUI();modal.classList.remove('open');});
    $('#logoutBtn')?.addEventListener('click',event=>{event.preventDefault();sessionStorage.removeItem('rd_demo_session');location.href='login.html';});
  }
})();
