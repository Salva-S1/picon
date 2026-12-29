"""Hace de servidor de usuarios (servidor/cuentas.sql) en las pruebas, para no llenar el de verdad. Con PICON_NUBE=1 se usa el de verdad."""
import json, os, secrets
class Nube:
    def __init__(self): self.t = {}; self.caida = False; self.pedidos = []
    def otros(self, u): return [{'yo': o['datos'].get('yo'), 'r': o['datos']['riv'][u], 'q': [q for q in (o['datos'].get('piques') or {}).values() if q.get('u') == u]} for o in self.t.values() if u in (o['datos'].get('riv') or {})]
    def u(self, d): return (d.get('yo') or {}).get('u')
    def crea(self, nombre, clave, datos):
        if nombre in self.t: return {'error': 'existe'}
        k = secrets.token_hex(24); self.t[nombre] = {'clave': clave, 'llaves': [k], 'datos': datos, 'rev': 1, 'fallos': 0}; return {'llave': k, 'rev': 1, 'otros': self.otros(self.u(datos))}
    def entra(self, nombre, clave):
        f = self.t.get(nombre)
        if not f: return {'error': 'no'}
        if f['fallos'] >= 5: return {'error': 'espera', 'min': 1}
        if f['clave'] != clave: f['fallos'] += 1; return {'error': 'clave'}
        k = secrets.token_hex(24); f['llaves'] = [k] + f['llaves'][:7]; f['fallos'] = 0; return {'llave': k, 'rev': f['rev'], 'datos': f['datos'], 'otros': self.otros(self.u(f['datos']))}
    def suyo(self, nombre, llave): f = self.t.get(nombre); return f if f and llave in f['llaves'] else None
    def lee(self, nombre, llave, rev):
        f = self.suyo(nombre, llave); return {'rev': f['rev'], 'datos': f['datos'] if f['rev'] != rev else None, 'otros': self.otros(self.u(f['datos']))} if f else {'error': 'llave'}
    def guarda(self, nombre, llave, rev, datos):
        f = self.suyo(nombre, llave)
        if not f: return {'error': 'llave'}
        if f['rev'] != rev: return {'error': 'rev', 'rev': f['rev'], 'datos': f['datos']}
        f['datos'] = datos; f['rev'] += 1; return {'rev': f['rev']}
    def cambia_clave(self, nombre, llave, clave):
        f = self.suyo(nombre, llave)
        if not f: return {'error': 'llave'}
        f['clave'] = clave; return {'ok': True}
    def atiende(self, ruta):
        if self.caida: return ruta.abort()
        f = ruta.request.url.split('picon_')[1]; d = {k[2:]: v for k, v in ruta.request.post_data_json.items()}; self.pedidos.append((f, len(ruta.request.post_data)))
        ruta.fulfill(status=200, headers={'access-control-allow-origin': '*', 'content-type': 'application/json'}, body=json.dumps(getattr(self, f)(**d)))
    def pon(self, contexto):
        if not os.environ.get('PICON_NUBE'): contexto.route('**/rest/v1/rpc/picon_*', self.atiende)
