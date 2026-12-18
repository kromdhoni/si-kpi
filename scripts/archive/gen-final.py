import json
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from pathlib import Path

data = json.loads(Path(r'C:\Users\K Romdhoni\Documents\si-kpi\data\migration-data.json').read_text('utf-8'))
xi_xii = data['xi_xii']
x_accounts = data['x_accounts']

# Old NIS list (2024xxxx)
old_nis_list = [s['nis'] for s in xi_xii]
# New account data
new_accounts = [s for s in xi_xii]

# Build node script
def gen_js():
    lines = [
        "const { initializeApp, cert } = require('firebase-admin/app');",
        "const { getAuth } = require('firebase-admin/auth');",
        "const { getFirestore } = require('firebase-admin/firestore');",
        "const fs = require('fs'), path = require('path');",
        "const sa = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'service-account.json'), 'utf-8'));",
        "initializeApp({ credential: cert(sa), projectId: 'si-kpi-ypm14' });",
        "const auth = getAuth(), db = getFirestore();",
    ]
    
    # Delete old accounts
    for s in xi_xii:
        lines.append(f"auth.deleteUser('{s['nis']}').catch(()=>{{}});")
        lines.append(f"db.collection('users').doc('{s['nis']}').delete().catch(()=>{{}});")
    
    lines.append("setTimeout(async () => {")
    lines.append("console.log('Old accounts deleted, creating new...');")
    
    # Create new accounts
    for s in xi_xii:
        nis = s['new_nis']
        pin = s['pin']
        nama = s['nama']
        kelas = s['kelas']
        lines.append(f"try { await auth.createUser({{ uid: '{nis}', email: '{nis}@ypm14.id', emailVerified: true, password: '{pin}' }}); } catch(e){{}}")
        lines.append(f"await db.collection('users').doc('{nis}').set({{ role: 'siswa', nama: '{nama}', nis: '{nis}', kelas: '{kelas}' }});")
    
    lines.append(f"console.log('Done: {len(xi_xii)} accounts');")
    lines.append("process.exit();")
    lines.append("}, 5000);")
    
    return '\n'.join(lines)

js = gen_js()
Path(r'C:\Users\K Romdhoni\Documents\si-kpi\scripts\migrate-xi-xii.cjs').write_text(js, encoding='utf-8')
print(f'Firebase script: {len(xi_xii)} accounts to migrate')

# Generate Excel
wb = Workbook()
wb.remove(wb.active)

hfont = Font(name='Arial', bold=True, color='FFFFFF', size=11)
hfill = PatternFill(start_color='1F4E79', fill_type='solid')
halign = Alignment(horizontal='center', vertical='center')
cfont = Font(name='Arial', size=10)
calign = Alignment(horizontal='center', vertical='center')
nalign = Alignment(horizontal='left', vertical='center')
border = Border(left=Side(style='thin'), right=Side(style='thin'), top=Side(style='thin'), bottom=Side(style='thin'))

# Group by class
from collections import defaultdict
by_class = defaultdict(list)
for s in xi_xii:
    by_class[s['kelas']].append(s)
for s in x_accounts:
    by_class[s['kelas']].append(s)

for kelas in sorted(by_class.keys()):
    ws = wb.create_sheet(title=kelas[:31])  # max 31 chars
    headers = ['No', 'NIS', 'Nama Siswa', 'Email (Akun)', 'PIN (Password)']
    widths = [6, 10, 42, 26, 14]
    for col, (h, w) in enumerate(zip(headers, widths), 1):
        cell = ws.cell(row=1, column=col, value=h)
        cell.font = hfont; cell.fill = hfill; cell.alignment = halign; cell.border = border
        ws.column_dimensions[chr(64 + col)].width = w
    for i, s in enumerate(by_class[kelas], 1):
        nis = s.get('new_nis', s['nis'])
        pin = s.get('pin', '?')
        email = f"{nis}@ypm14.id"
        vals = [i, nis, s['nama'], email, pin]
        for col, v in enumerate(vals, 1):
            cell = ws.cell(row=i+1, column=col, value=v)
            cell.font = cfont
            cell.alignment = halign if col != 3 else nalign
            cell.border = border

xlsx = r'C:\Users\K Romdhoni\Documents\si-kpi\data-akun-all.xlsx'
wb.save(xlsx)
print(f'Excel: {xlsx} ({len(by_class)} sheets)')
