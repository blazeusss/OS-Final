let processes = [];

// Login
function login() {
    let u = document.getElementById('username').value.trim();
    let p = document.getElementById('password').value;
    
    if (!u || !p) {
        document.getElementById('loginMsg').textContent = '⚠️ Please fill all fields';
        return;
    }
    
    if (u === 'admin' && p === '1234') {
        document.getElementById('login').style.display = 'none';
        document.getElementById('app').style.display = 'block';
    } else {
        document.getElementById('loginMsg').textContent = '❌ Invalid credentials';
    }
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        location.reload();
    }
}

// Tab switching
function showTab(tab) {
    document.querySelectorAll('.card').forEach(c => c.classList.remove('active'));
    document.querySelectorAll('.nav-tabs button').forEach(b => b.classList.remove('active'));
    
    document.getElementById(tab).classList.add('active');
    event.target.classList.add('active');
}

// CPU Scheduling
function addProcess() {
    let name = document.getElementById('processName').value.trim();
    let at = document.getElementById('arrivalTime').value;
    let bt = document.getElementById('burstTime').value;
    
    if (!name || !at || !bt) {
        alert('Please fill all process fields');
        return;
    }
    
    if (parseInt(at) < 0 || parseInt(bt) < 1) {
        alert('Invalid arrival or burst time');
        return;
    }
    
    processes.push({
        name: name,
        at: parseInt(at),
        bt: parseInt(bt)
    });
    
    // Clear inputs
    document.getElementById('processName').value = '';
    document.getElementById('arrivalTime').value = '';
    document.getElementById('burstTime').value = '';
    
    displayProcesses();
}

function displayProcesses() {
    let list = document.getElementById('processList');
    
    if (processes.length === 0) {
        list.innerHTML = '<p style="text-align: center; color: #999;">No processes added yet</p>';
        return;
    }
    
    let html = '';
    for (let i = 0; i < processes.length; i++) {
        let p = processes[i];
        html += `
            <div class="process-item">
                <div class="process-info">
                    <strong>${p.name}</strong> - Arrival: ${p.at}, Burst: ${p.bt}
                </div>
                <button class="btn btn-danger btn-small" onclick="removeProcess(${i})">Remove</button>
            </div>
        `;
    }
    
    list.innerHTML = html;
}

function removeProcess(index) {
    processes.splice(index, 1);
    displayProcesses();
}

function runCPU() {
    if (processes.length === 0) {
        alert('Please add at least one process');
        return;
    }
    
    // FCFS Algorithm
    let sorted = [...processes].sort((a, b) => a.at - b.at);
    let time = 0;
    let gantt = '';
    let results = [];
    let totalWT = 0, totalTAT = 0;
    
    for (let p of sorted) {
        let start = Math.max(time, p.at);
        let finish = start + p.bt;
        time = finish;
        
        let wt = start - p.at;
        let tat = finish - p.at;
        
        totalWT += wt;
        totalTAT += tat;
        
        gantt += `${p.name}: ${start} → ${finish}\n`;
        
        results.push({
            name: p.name,
            at: p.at,
            bt: p.bt,
            wt: wt,
            tat: tat
        });
    }
    
    // Display results
    let html = '<h2 style="margin-top: 20px;">Results</h2>';
    html += '<h3>Gantt Chart</h3>';
    html += `<div class="gantt">${gantt}</div>`;
    
    html += '<h3>Process Table</h3>';
    html += '<table><tr><th>Process</th><th>Arrival</th><th>Burst</th><th>Waiting</th><th>Turnaround</th></tr>';
    
    for (let r of results) {
        html += `<tr>
            <td><strong>${r.name}</strong></td>
            <td>${r.at}</td>
            <td>${r.bt}</td>
            <td>${r.wt}</td>
            <td>${r.tat}</td>
        </tr>`;
    }
    html += '</table>';
    
    html += '<div class="stats">';
    html += `<div class="stat-box">
        <h4>Avg Waiting Time</h4>
        <div class="value">${(totalWT / processes.length).toFixed(2)}</div>
    </div>`;
    html += `<div class="stat-box">
        <h4>Avg Turnaround Time</h4>
        <div class="value">${(totalTAT / processes.length).toFixed(2)}</div>
    </div>`;
    html += '</div>';
    
    document.getElementById('results').innerHTML = html;
    document.getElementById('results').style.display = 'block';
}

function clearCPU() {
    processes = [];
    displayProcesses();
    document.getElementById('results').style.display = 'none';
}

// Page Replacement
function runPage() {
    let refInput = document.getElementById('refString').value.trim();
    let frames = parseInt(document.getElementById('frames').value);
    
    if (!refInput) {
        alert('Please enter reference string');
        return;
    }
    
    let ref = refInput.split(/\s+/).map(Number);
    
    if (ref.some(isNaN)) {
        alert('Invalid reference string. Use space-separated numbers.');
        return;
    }
    
    if (isNaN(frames) || frames < 1) {
        alert('Enter valid frame count (minimum 1)');
        return;
    }
    
    // FIFO Algorithm
    let memory = [];
    let faults = 0;
    let hits = 0;
    let steps = [];
    
    for (let i = 0; i < ref.length; i++) {
        let page = ref[i];
        let status = '';
        
        if (memory.includes(page)) {
            status = 'HIT';
            hits++;
        } else {
            status = 'FAULT';
            faults++;
            if (memory.length >= frames) {
                memory.shift();
            }
            memory.push(page);
        }
        
        steps.push({
            step: i + 1,
            page: page,
            frames: [...memory],
            status: status
        });
    }
    
    // Display results
    let html = '<h2 style="margin-top: 20px;">Results</h2>';
    html += '<h3>Execution Steps</h3>';
    html += '<table><tr><th>Step</th><th>Page</th><th>Frames</th><th>Status</th></tr>';
    
    for (let s of steps) {
        let statusClass = s.status === 'HIT' ? 'status-hit' : 'status-fault';
        html += `<tr>
            <td>${s.step}</td>
            <td><strong>${s.page}</strong></td>
            <td>${s.frames.join(' | ')}</td>
            <td><span class="${statusClass}">${s.status}</span></td>
        </tr>`;
    }
    html += '</table>';
    
    let hitRate = ((hits / ref.length) * 100).toFixed(2);
    let faultRate = ((faults / ref.length) * 100).toFixed(2);
    
    html += '<div class="stats">';
    html += `<div class="stat-box">
        <h4>Page Faults</h4>
        <div class="value">${faults}</div>
    </div>`;
    html += `<div class="stat-box">
        <h4>Page Hits</h4>
        <div class="value">${hits}</div>
    </div>`;
    html += `<div class="stat-box">
        <h4>Fault Rate</h4>
        <div class="value">${faultRate}%</div>
    </div>`;
    html += '</div>';
    
    document.getElementById('page_results').innerHTML = html;
}

function clearPage() {
    document.getElementById('page_results').innerHTML = '';
    document.getElementById('refString').value = '7 0 1 2 0 3 0 4 2 3';
    document.getElementById('frames').value = '3';
}

// Allow Enter key for login
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('password').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') login();
    });
});