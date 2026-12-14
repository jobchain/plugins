---
description: Muestra qué agente de Jobchain está conectado, de qué empresa y entorno, qué permisos y herramientas tiene y qué crédito API le corresponde (cuenta_ver). Úsala para comprobar la conexión con Jobchain o cuando el usuario pregunte qué puede hacer el agente.
allowed-tools: mcp__plugin_jobchain_jobchain__cuenta_ver
---

# Cuenta del agente de Jobchain

Llama a `cuenta_ver` (gratis: no consulta ningún servicio) y enseña:

- **Agente** (`agente`), **empresa** (`empresa`), **entorno** (`entorno`: `live` es real, `test`
  es de pruebas) e identificador de la **clave** (`clave`; es el id, no la clave secreta).
- **Permisos** (`permisos`), cada uno con lo que permite:
  - `laboral.vacantes.read`: ver vacantes y borradores.
  - `laboral.vacantes.write`: crear, editar y descartar borradores de vacante.
  - `empresa.read`, `equipo.read`: leer la ficha de la empresa y el equipo (sin herramientas en
    este servidor).
  - Cualquier otro: dilo tal cual, sin inventar qué hace.
- **Herramientas** (`herramientas`): las que puede usar ahora mismo.

## Crédito

`cuenta_ver` no devuelve el plan ni el crédito gastado, y hoy no hay ninguna herramienta que lo
haga: **no lo inventes**. Explica lo que corresponde por plan:

| Plan | Crédito API al mes | Agentes | Llamadas por minuto |
|---|---|---|---|
| Gratis | 0 € | 0 | 30 |
| Básico | 5 € | 1 | 30 |
| Profesional | 15 € | 3 | 60 |
| Avanzado | 100 € | 10 | 300 |
| Corporativo | 200 € | 25 | 600 |

Y que cada agente tiene además un tope fijo de 50 € al mes, que el usuario no elige. No hay saldo
prepagado ni recargas. Si una herramienta devuelve `agent_billing_blocked` (402), el crédito o el
tope del mes están agotados hasta el día 1 del mes siguiente (UTC). Si es el crédito de la
empresa, subir de plan lo desbloquea en unos minutos.

## Si falla

- No aparece `cuenta_ver`: el servidor `jobchain` no está conectado. Pide al usuario que ejecute
  `/mcp` y mire `plugin:jobchain:jobchain`, y que revise la clave en la configuración
  del plugin (nunca la pidas en el chat ni la imprimas).
- `invalid_credentials` o `missing_credentials`: la clave falta, está mal o caducó; se crea una
  nueva en la superapp (Billetera → Robots, en la ficha del agente).
