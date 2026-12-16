---
description: Muestra qué agente de Jobchain está conectado, si actúa para una persona o para una empresa, en qué entorno, qué permisos y herramientas tiene y qué crédito API corresponde a cada plan (cuenta_ver). Úsala para comprobar la conexión con Jobchain o cuando el usuario pregunte qué puede hacer el agente.
allowed-tools: mcp__plugin_jobchain_jobchain__cuenta_ver
---

# Cuenta del agente de Jobchain

Llama a `cuenta_ver` (gratis: no consulta ningún servicio) y enseña:

- **Para quién actúa** (`para`): `persona` o `empresa`. Dilo lo primero. Si es una empresa, su
  identificador (`empresa`); si es una persona, ese campo no viene.
- **Agente** (`agente`), **entorno** (`entorno`: `live` es real, `test` es de pruebas) e
  identificador de la **clave** (`clave`; es el id, no la clave secreta).
- **Permisos** (`permisos`), cada uno con lo que permite:

| Permiso | Para | Qué permite |
|---|---|---|
| `yo.laboral.ofertas.read` | Persona | Buscar y ver ofertas abiertas |
| `yo.laboral.guardadas.read` | Persona | Ver sus ofertas guardadas |
| `yo.laboral.guardadas.write` | Persona | Guardar ofertas y quitar las que guardó un agente |
| `yo.laboral.candidaturas.read` | Persona | Ver sus candidaturas |
| `yo.calendario.citas.read` | Persona | Ver cuándo está ocupada |
| `yo.calendario.detalles.read` | Persona | Ver también el título de sus citas (no en las de empresa) |
| `laboral.vacantes.read` | Empresa | Ver vacantes y borradores |
| `laboral.vacantes.write` | Empresa | Crear, editar y descartar borradores de vacante |
| `laboral.vacantes.publicar` | Empresa | Proponer publicar una vacante (apagado hoy en pruebas) |
| `social.posts.read` | Empresa | Ver posts, borradores, comentarios y estadísticas |
| `social.posts.write` | Empresa | Crear, editar y descartar borradores de post, y borrar posts publicados |
| `social.posts.publicar` | Empresa | Proponer publicar un post, que aprueba una persona con su PIN |
| `social.comentarios.write` | Empresa | Responder comentarios (apagado hoy en pruebas) |

  Cualquier otro: dilo tal cual y di que hoy no tiene herramientas aquí. No inventes qué hace.
- **Herramientas** (`herramientas`): las que puede usar ahora mismo.

No hay pantalla para cambiar los permisos de un agente: para darle más o menos, la persona lo para y
crea otro. La API de Jobchain permite quitar permisos a un agente personal, pero no a uno de empresa,
y nunca añadirlos.

## Crédito

`cuenta_ver` no devuelve el plan ni el crédito gastado, y hoy no hay ninguna herramienta que lo
haga: **no lo inventes**. Con una clave de prueba (`entorno: "test"`) no se paga nada. Con una clave
real, esto es lo que corresponde por plan. Enseña solo las columnas de su tipo de agente:

| Plan | Crédito API al mes | Empresa: agentes | Empresa: llamadas por minuto | Persona: agentes | Persona: llamadas por minuto |
|---|---|---|---|---|---|
| Gratis | 0 € | 0 | — | no puede crear | — |
| Básico | 5 € | 1 | 30 | sin tope | 30 |
| Profesional | 15 € | 3 | 60 | sin tope | 30 |
| Avanzado | 100 € | 10 | 60 | sin tope | 60 |
| Corporativo | 200 € | 25 | 60 | sin tope | 60 |

Las llamadas por minuto son por agente y a través de este servidor, que no pasa de 60. El crédito es
de la empresa o, en un agente personal, de la persona: lo comparten todos sus agentes. Cada agente
tiene además un tope fijo de 50 € al mes, que el usuario no elige. No hay saldo prepagado ni recargas.
Si una herramienta devuelve `agent_billing_blocked` (402), el crédito o el tope del mes están agotados
hasta el día 1 del mes siguiente (UTC). Si es el crédito del plan, subir de plan lo desbloquea en unos
minutos.

La persona ve el gasto y la actividad de su agente personal en `app.dev0.jobchain.dev/agentes`, en la
ficha del agente. Ahí también puede pararlo.

## Si falla

- No aparece `cuenta_ver`: el servidor `jobchain` no está conectado. Pide al usuario que revise la
  clave en la configuración del plugin (nunca la pidas en el chat ni la imprimas). En Claude Code, que
  ejecute además `/mcp` y mire `plugin:jobchain:jobchain`.
- `invalid_credentials` o `missing_credentials`: la clave falta, está mal, caducó o es `jobs_live_`
  (este plugin solo funciona con `jobs_test_`). Para un agente personal, se crea otro agente en
  `app.dev0.jobchain.dev/agentes`. Para uno de empresa, una persona propietaria o administradora crea
  otra clave por la API de Jobchain. Si no sabes de qué tipo es, di las dos opciones.
