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

  // Role-specific workspace
  const nav = $('#sideNav');
  if (nav) {
    const session = getSession();
    if (!session) { location.replace('login.html'); return; }
    const role = session.role || 'user';
    const roleConfig = {
      user: {title:'My dashboard',subtitle:'Track your submitted concerns',welcome:'Your concerns matter.',desc:'Follow your requests and stay up to date with every response.',mark:'♙',table:'My complaints',tableDesc:'Your recent submissions and their status',stats:[['▤','3','My complaints','violet'],['◷','1','In progress','amber'],['✓','1','Resolved','green'],['●','1','Pending','blue']],nav:[['▦','Overview','dashboard.html'],['＋','New complaint','submit-complaint.html'],['▤','My complaints','#complaints']],actions:[['＋','Submit a complaint','Start a new request','submit-complaint.html'],['◷','Track progress','Review the latest status','#complaints']]},
      admin: {title:'Admin control center',subtitle:'Platform-wide operations overview',welcome:'Welcome to your control center.',desc:'A complete overview of complaints, people and service performance.',mark:'◈',table:'All complaints',tableDesc:'Monitor every request across the platform',stats:[['▤','12','Total complaints','violet'],['◷','4','In progress','amber'],['✓','6','Resolved','green'],['●','2','Pending review','blue']],nav:[['▦','Overview','dashboard.html'],['▤','All complaints','#complaints'],['♙','User management','#quickActions'],['⚙','System settings','#quickActions']],actions:[['♙','Manage users','Review demo user accounts','#complaints'],['▤','Review complaints','View all incoming requests','#complaints'],['⚙','System overview','Explore platform operations','#quickActions']]},
      manager: {title:'Manager workspace',subtitle:'Team workload and complaint assignments',welcome:'Keep the team moving forward.',desc:'Review incoming complaints, prioritize work and coordinate your staff.',mark:'▣',table:'Team complaints',tableDesc:'Requests requiring review and team follow-up',stats:[['▤','12','Team complaints','violet'],['◷','4','In progress','amber'],['✓','6','Resolved','green'],['●','2','Awaiting assignment','blue']],nav:[['▦','Overview','dashboard.html'],['▤','Review complaints','#complaints'],['♙','Staff assignments','#complaints'],['◷','Workload','#quickActions']],actions:[['▤','Review queue','Check new and pending complaints','#complaints'],['♙','Assign staff','Coordinate team ownership','#complaints'],['◷','Monitor workload','Follow active work','#quickActions']]},
      staff: {title:'Staff workspace',subtitle:'Your assigned service requests',welcome:'Ready to make a difference?',desc:'Focus on assigned complaints and keep requesters informed.',mark:'⚙',table:'Assigned complaints',tableDesc:'Requests currently assigned to your team',stats:[['▤','5','Assigned to me','violet'],['◷','2','In progress','amber'],['✓','2','Resolved','green'],['●','1','Waiting','blue']],nav:[['▦','Overview','dashboard.html'],['▤','Assigned complaints','#complaints'],['✓','Completed work','#complaints']],actions:[['▤','Open assigned work','Review requests assigned to you','#complaints'],['✓','Update progress','Keep complaint status up to date','#complaints']]}
    };
    const config = roleConfig[role] || roleConfig.user;
    $('#userName').textContent = session.name || 'Demo User';
    $('#userRole').textContent = session.label || 'User workspace';
    $('#userAvatar').textContent = (session.name || 'D').charAt(0).toUpperCase();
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
    nav.innerHTML = config.nav.map((item,i)=>`<a class="side-link ${i===0?'active':''}" href="${item[2]}"><span>${item[0]}</span>${item[1]}</a>`).join('');
    $('#statsGrid').innerHTML = config.stats.map(item=>`<article class="stat-card"><span class="stat-icon ${item[3]}">${item[0]}</span><div><strong>${item[1]}</strong><small>${item[2]}</small></div></article>`).join('');
    $('#quickActions').innerHTML = config.actions.map(item=>`<a class="quick-card" href="${item[3]}"><span class="q-icon">${item[0]}</span><span><b>${item[1]}</b><small>${item[2]}</small></span></a>`).join('');
    const ownItems = getComplaints();
    let rows = [...sampleComplaints, ...ownItems];
    if (role === 'user') rows = rows.slice(0,3).concat(ownItems);
    if (role === 'staff') rows = rows.filter(item => item.owner === 'Taylor Reed' || ownItems.includes(item));
    const renderRows = filter => {
      const filtered = rows.filter(item => `${item.title} ${item.category} ${item.status} ${item.id}`.toLowerCase().includes(filter.toLowerCase()));
      $('#complaintRows').innerHTML = filtered.length ? filtered.map(item=>`<tr><td><strong>${escapeHTML(item.title)}</strong><div class="subtle">#${escapeHTML(item.id)}</div></td><td>${escapeHTML(item.category)}</td><td>${escapeHTML(item.date)}</td><td>${escapeHTML(item.priority || 'Medium')}</td><td><span class="badge ${item.status==='Resolved'?'success':item.status==='In Progress'?'info':'warning'}">${escapeHTML(item.status)}</span></td></tr>`).join('') : '<tr><td class="empty" colspan="5">No matching complaints found.</td></tr>';
    };
    renderRows('');
    $('#searchComplaints')?.addEventListener('input',event=>renderRows(event.target.value));
    $('#logoutBtn')?.addEventListener('click',event=>{event.preventDefault();sessionStorage.removeItem('rd_demo_session');location.href='login.html';});
  }
})();
