#!/usr/bin/env python3
import base64, json, sys, urllib.request, urllib.error
from pathlib import Path

BASE='https://dpt-chel.ru/wp-json/wc/v3'
USER='codex'; PASS='bbsv7PzOO3ZzUuryJbv5Dd60'
AUTH=base64.b64encode(f'{USER}:{PASS}'.encode()).decode()
HEADERS={'Authorization':f'Basic {AUTH}','Content-Type':'application/json'}
BACKUP_DIR=Path('/home/garik/my-project/my-project/tmp/live-backups/20260519-catalog-fix')
BACKUP_DIR.mkdir(parents=True, exist_ok=True)
CAT_BACKUP=BACKUP_DIR/'product_cat_backup_before_fix_20260519.json'
REL_BACKUP=BACKUP_DIR/'product_relations_before_fix_20260519.json'

ROOT_HOLES=27
INSERT_BODIES=44
TOKARNYE_OPRAVKI=277
VDI=151

def api(method,path,data=None):
    payload=None if data is None else json.dumps(data).encode()
    req=urllib.request.Request(BASE+path,data=payload,method=method,headers=HEADERS)
    with urllib.request.urlopen(req,timeout=90) as r:
        raw=r.read().decode()
        return json.loads(raw) if raw else None

def get_all_categories():
    page=1; items=[]
    while True:
        batch=api('GET', f'/products/categories?per_page=100&page={page}&orderby=id&order=asc')
        if not batch: break
        items.extend(batch)
        if len(batch)<100: break
        page+=1
    return items

def get_products_in_category(cat_id):
    page=1; items=[]
    while True:
        batch=api('GET', f'/products?category={int(cat_id)}&per_page=100&page={page}&orderby=id&order=asc')
        if not batch: break
        items.extend(batch)
        if len(batch)<100: break
        page+=1
    return items

class Tree:
    def __init__(self):
        self.refresh()
    def refresh(self):
        self.categories={int(c['id']):c for c in get_all_categories()}
    def backup(self):
        CAT_BACKUP.write_text(json.dumps(list(self.categories.values()),ensure_ascii=False,indent=2),encoding='utf-8')
    def get(self,cid):
        return self.categories.get(int(cid))
    def by_parent(self,parent):
        return [c for c in self.categories.values() if int(c['parent'])==int(parent)]
    def find_child(self,parent,name):
        for c in self.by_parent(parent):
            if c['name']==name:
                return c
        return None
    def ensure_child(self,parent,name,slug=None):
        found=self.find_child(parent,name)
        if found: return found
        payload={'name':name,'parent':int(parent)}
        if slug: payload['slug']=slug
        created=api('POST','/products/categories',payload)
        self.categories[int(created['id'])]=created
        print('CREATED', created['id'], name, 'under', parent)
        return created
    def update(self,cid,**fields):
        cur=self.get(cid)
        payload={}
        for k,v in fields.items():
            if v is not None and cur.get(k)!=v:
                payload[k]=v
        if not payload:
            return cur
        updated=api('PUT', f'/products/categories/{cid}', payload)
        self.categories[int(cid)]=updated
        print('UPDATED', cid, payload)
        return updated


def backup_relations(cat_ids):
    rows=[]
    for cid in cat_ids:
        for p in get_products_in_category(cid):
            rows.append({
                'product_id':p['id'],
                'name':p.get('name'),
                'sku':p.get('sku'),
                'source_category':cid,
                'categories_before':[{'id':c['id'],'name':c['name']} for c in p.get('categories',[])]
            })
    REL_BACKUP.write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8')


def main():
    tree=Tree()
    tree.backup()
    backup_relations([INSERT_BODIES, TOKARNYE_OPRAVKI, VDI, 243,244,245,246,247,678,679,680,681,682,683,684,685,686,687,688,689])

    # Ensure direct structure under replaceable-insert drill bodies.
    c2d = tree.ensure_child(INSERT_BODIES, '2D', '2d-insert-drill-bodies')
    c3d = tree.ensure_child(INSERT_BODIES, '3D', '3d')
    c4d = tree.ensure_child(INSERT_BODIES, '4D', '4d')
    c5d = tree.ensure_child(INSERT_BODIES, '5D', '5d')
    c6d = tree.ensure_child(INSERT_BODIES, '6D', '6d')
    cplates = tree.ensure_child(INSERT_BODIES, 'Пластины', 'plastiny-korpusa-sverl')
    cspares = tree.ensure_child(INSERT_BODIES, 'Запчасти', 'zapchasti-insert-drill-bodies')

    # Normalize existing direct children names/parents if needed.
    for cid, parent, name in [
        (244, INSERT_BODIES, '3D'),
        (245, INSERT_BODIES, '4D'),
        (246, INSERT_BODIES, '5D'),
        (247, INSERT_BODIES, '6D'),
        (35, INSERT_BODIES, 'Пластины'),
        (31, INSERT_BODIES, 'Запчасти'),
    ]:
        if tree.get(cid):
            tree.update(cid, parent=parent, name=name)

    # Move depth-specific legacy children under the right depth buckets.
    move_map={
        243:c2d['id'], 678:c2d['id'], 687:c2d['id'],
        683:c3d['id'], 679:c3d['id'], 688:c3d['id'],
        684:c4d['id'], 680:c4d['id'], 689:c4d['id'],
        685:c5d['id'], 681:c5d['id'],
        686:c6d['id'], 682:c6d['id'],
    }
    for cid,parent in move_map.items():
        if tree.get(cid):
            tree.update(cid,parent=parent)

    # VDI must be a separate branch under Оснастка для станков, not inside turning holders.
    if tree.get(VDI):
        tree.update(VDI, parent=29)
    if tree.get(152):
        tree.update(152, parent=VDI)
    if tree.get(153):
        tree.update(153, parent=VDI)
    if tree.get(TOKARNYE_OPRAVKI):
        tree.ensure_child(TOKARNYE_OPRAVKI, 'Внутренние', 'tokarnye-opravki-vnutrennie')
        tree.ensure_child(TOKARNYE_OPRAVKI, 'Запчасти', 'tokarnye-opravki-zapchasti')

    print('Catalog fix 2026-05-19 complete.')

if __name__=='__main__':
    try:
        main()
    except urllib.error.HTTPError as exc:
        print('HTTP ERROR', exc.code, exc.reason)
        print(exc.read().decode('utf-8','replace'))
        sys.exit(1)
