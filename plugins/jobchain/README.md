# Plugin de Jobchain para Claude Code

Conecta Claude Code (terminal o VS Code) con el servidor MCP de Jobchain y añade tres comandos:

| Comando | Qué hace |
|---|---|
| `/jobchain:vacante [descripción]` | Te guía para crear un **borrador** de vacante: pregunta lo que falte, te enseña el resumen y lo crea cuando dices «sí». |
| `/jobchain:borradores [descartados]` | Lista los borradores de vacante de la empresa y descarta los que elijas (con confirmación). |
| `/jobchain:cuenta` | Qué agente eres, de qué empresa y entorno, qué permisos y herramientas tienes y qué crédito API corresponde a cada plan. |

Además lleva la skill `usar-jobchain`, que Claude carga sola cuando trabaja con Jobchain. En ella
están las reglas: todo entra como borrador y lo publica una persona con su PIN; siempre se usa
`claveIdempotencia` al crear; lo que cuesta cada llamada; qué hacer con cada error; y que un agente
nunca mueve dinero.

## 1. Crea el agente y su clave

Solo lo puede hacer una persona **propietaria o administradora** de la empresa, con la identidad
verificada:

1. En la superapp, abre **Billetera → Robots → Nuevo agente** y elige la empresa. En **Robots**
   hay una fila por agente; en su ficha ves sus claves y permisos, creas una clave nueva (con tu
   PIN) o lo revocas. También se puede crear por la API de Jobchain ID, con tu PIN.
2. Dale solo los permisos que necesite:
   - `laboral.vacantes.read`: ver vacantes y borradores.
   - `laboral.vacantes.write`: crear, editar y descartar borradores.
3. Confirma con tu PIN o tu huella. La clave se enseña **una sola vez** y tiene la forma
   `jobs_live_…` (o `jobs_test_…` para pruebas).

Tú respondes de lo que haga el agente. Una clave dura como mucho 30 días y un agente, 90. No pongas
lista de IP en la clave: hoy esas claves no funcionan a través del MCP.

## 2. Ten la clave a mano

Al activar el plugin, Claude Code te pide la **clave del agente** (`api_key`) en un cuadro con la
entrada oculta y la guarda cifrada en su almacén de credenciales, nunca en `settings.json` ni en el
repositorio. Ningún archivo del plugin contiene la clave, y tú tampoco debes ponerla en ninguno.

- La URL del servidor va fija en el plugin (`https://apis.dev0.jobchain.dev/mcp/v1`, pruebas, hasta que
  haya producción): nada de tu entorno puede desviar la clave a otro servidor.
- Para cambiarla (por ejemplo, al caducar a los 30 días), vuelve a configurar el plugin desde
  `/plugin`.
- No la pegues nunca en el chat.

Sin plugin (con `claude mcp add`), la guía «Conecta tu agente» usa la variable `JOBCHAIN_MCP_KEY` y
el Llavero del Mac:

```sh
security add-generic-password -a "$USER" -s jobchain-mcp -w   # te pide la clave sin enseñarla
```

## 3. Instala el plugin

En la terminal (Claude Code 2.1.275 o posterior):

```sh
claude plugin marketplace add jobchain/plugins
claude plugin install jobchain@jobchain
```

O dentro de una sesión de Claude Code: `/plugin marketplace add jobchain/plugins` y luego
`/plugin install jobchain@jobchain`.

En **Codex** (terminal o la app de escritorio de ChatGPT):

```sh
codex plugin marketplace add jobchain/plugins
```

y después instálalo desde el navegador de plugins (`/plugins` en la terminal, pestaña **Plugins**
en la app). Codex te pide la clave del agente al conectarlo.

Para recibir las versiones nuevas: `claude plugin update jobchain@jobchain`, o activa la
actualización automática del catálogo `jobchain` en `/plugin`.

## 4. Pruébalo

1. `/mcp`: el servidor `plugin:jobchain:jobchain` debe salir conectado.
2. `/jobchain:cuenta`: comprueba el agente, la empresa, el entorno y los permisos.
3. `/jobchain:vacante camarero en Viena, 2 plazas, 14,50 €/h, viernes y sábados de 18 a 23`
4. `/jobchain:borradores`: el borrador nuevo aparece en la lista.

Para publicarlo, una persona de la empresa lo revisa en la superapp y lo confirma con su PIN. El
agente nunca publica ni mueve dinero.

## Herramientas que usa

Son las que hoy tiene el servidor (`mcp/src/tools`). Claude solo ve las que permiten los permisos
del agente.

| Herramienta | Permiso | Precio por llamada |
|---|---|---|
| `cuenta_ver` | ninguno | 0 € |
| `laboral_listar_vacantes` | `laboral.vacantes.read` | mínimo 0,001 € por llamada; 0,001 € por cada 50 resultados o fracción |
| `laboral_listar_borradores_vacante` | `laboral.vacantes.read` | mínimo 0,001 € por llamada; 0,001 € por cada 50 resultados o fracción |
| `laboral_ver_borrador_vacante` | `laboral.vacantes.read` | 0,001 € |
| `laboral_crear_borrador_vacante` | `laboral.vacantes.write` | 0,005 € |
| `laboral_editar_borrador_vacante` | `laboral.vacantes.write` | 0,005 € |
| `laboral_descartar_borrador_vacante` | `laboral.vacantes.write` | 0 € |

Cada plan trae un crédito API al mes (Básico 5 €, Profesional 15 €, Avanzado 100 €, Corporativo
200 €). Cada agente tiene además un tope fijo de 50 € al mes: no lo eliges tú. No hay saldo
prepagado ni recargas. No se cobran los errores, las llamadas rechazadas por límite ni las
repeticiones.

Los comandos `/jobchain:cuenta` y `/jobchain:borradores` aprueban de antemano solo herramientas de
lectura. Crear, editar y descartar siempre te piden permiso.

## Si algo falla

| Lo que ves | Qué hacer |
|---|---|
| `/mcp` dice «Failed to connect» con 401 | La clave del plugin está mal o caducó. Revísala desde `/plugin` y, si hace falta, crea otra clave. |
| No aparecen herramientas `laboral_*` | Al agente le faltan permisos. `/jobchain:cuenta` los enseña. |
| `agent_billing_blocked` (402) | Se acabó el crédito del mes o el tope del agente. Vuelve el día 1 del mes siguiente (UTC). Si es el crédito de la empresa, subir de plan lo desbloquea en unos minutos. |
| `rate_limit_reached` (429) | Demasiadas llamadas por minuto. Claude espera y reintenta. |
| `upstream_unreachable` (503) | Jobchain no responde. Claude reintenta con la misma clave de idempotencia. |

Para ver la configuración sin enseñar la clave: `claude mcp get plugin:jobchain:jobchain` (la
cabecera sale como `[REDACTED]`).

## Desarrollo

```sh
claude plugin validate ./claude-plugin    # formato del plugin (comando oficial)
claude plugin validate .                  # marketplace (desde la raíz del repo)
npm test --workspace=mcp -- claude-plugin # JSON, herramientas citadas, permisos y secretos
```

El test `mcp/test/claude-plugin.spec.ts` comprueba que los JSON parsean, que cada herramienta citada
en las skills y en este README existe en `mcp/src/tools`, que la tabla de `usar-jobchain` tiene
todas las herramientas con su permiso real, que `allowed-tools` solo aprueba herramientas de
lectura y que ningún archivo lleva una clave en claro. **Si añades una herramienta al servidor,
añádela a la tabla de `skills/usar-jobchain/SKILL.md`, o el test falla.**

## Fuentes

- Guía interna «Conecta tu agente de IA a Jobchain» (12-dic-2026), resumida en los puntos 1 y 2.
- Precios, crédito por plan y tope por agente: los del código de Jobchain (`agent-pricing.ts`, en
  backend-auth). Si otro documento dice otra cosa, manda el código.
- Documentación oficial de Claude Code, consultada el 12-dic-2026:
  - Manifiesto del plugin: https://code.claude.com/docs/en/plugins-reference
  - Componentes (skills, comandos, servidores MCP): https://code.claude.com/docs/en/plugins/components.md
  - Marketplaces: https://code.claude.com/docs/en/plugin-marketplaces y https://code.claude.com/docs/en/plugins/host-marketplace
  - Instalar plugins: https://code.claude.com/docs/en/plugins/install
  - MCP, variables `${VAR}` y `${VAR:-defecto}` en `.mcp.json` y variables de credenciales: https://code.claude.com/docs/en/mcp
  - Skills (frontmatter, `$ARGUMENTS`, `allowed-tools`): https://code.claude.com/docs/en/skills
