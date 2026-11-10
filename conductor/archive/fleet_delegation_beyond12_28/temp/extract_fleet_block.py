import re, os
P = r'C:\luiscla27\projects\dndbeyond-printenhance\conductor\tracks.md'
D = open(P, encoding='utf-8').read()
M = re.search(r'fleet_delegation_beyond12_28.*?(?=\n\n### |\Z)', D, re.S)
seg = (M.group(0)[-500:] if M else 'block not found')
os.makedirs('temp', exist_ok=True)
open('temp/fleet_block_snippet.txt', 'w', encoding='utf-8').write(seg)
print('wrote temp/fleet_block_snippet.txt bytes', len(seg))
