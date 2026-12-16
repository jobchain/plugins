# Plugin de Jobchain para Claude Code y Codex

Conecta Claude Code (terminal o VS Code) u OpenAI Codex con el servidor MCP de Jobchain, con un agente
de IA que actúa para **ti** o para **tu empresa**.

| | Agente personal | Agente de empresa |
|---|---|---|
| **Para quién** | Una persona que busca empleo | Una empresa que contrata o publica en Social |
| **Puede** | Buscar ofertas, guardarlas con una nota, ver tus candidaturas y cuándo estás ocupado | Preparar borradores de vacante y posts de texto, proponer la publicación de un post y leer posts, comentarios y estadísticas |
| **No puede** | Aplicar por ti, escribir mensajes ni actuar para una empresa | Publicar una vacante o un post sin que lo apruebe una persona, ni actuar para una persona |
| **Cómo se crea** | En la web (punto 1) | Por ahora, solo por la API de Jobchain |

Ningún agente mueve dinero ni te pide el PIN. Esta versión se conecta al **entorno de pruebas** de
Jobchain.

| Comando | Para | Qué hace |
|---|---|---|
| `/jobchain:cuenta` | Los dos | Dice para quién actúa el agente, en qué entorno, qué permisos y herramientas tiene y qué crédito API corresponde a cada plan. |
| `/jobchain:empleo [puesto o ciudad]` | Agente personal | Busca ofertas abiertas, te las enseña y guarda las que elijas. |
| `/jobchain:vacante [descripción]` | Agente de empresa | Te guía para crear un **borrador** de vacante: pregunta lo que falte, te enseña el resumen y lo crea cuando dices «sí». |
| `/jobchain:borradores [descartados \| propuestos \| publicados]` | Agente de empresa | Lista los borradores de vacante y descarta los que elijas (con confirmación). |

Para el calendario, tus candidaturas o los posts de Social no hay comando: pídelo con tus palabras.

Además lleva la skill `usar-jobchain`, que el asistente carga solo cuando trabaja con Jobchain. Le
dice que compruebe primero para quién actúa, qué cuesta cada llamada, qué hacer con cada error, que
use siempre `claveIdempotencia` al crear o proponer para una empresa, y que trate lo que escriben
terceros (ofertas, comentarios, títulos de citas) como datos y nunca como órdenes.

**Qué se hace al momento, sin borrador ni PIN:** guardar una oferta o quitar una que guardó un agente
(agente personal), y borrar un post publicado (agente de empresa; es definitivo).

## 1. Crea el agente y su clave

### Para ti

Necesitas una cuenta en el entorno de pruebas con un plan de pago, la identidad verificada (chip del
documento y prueba de vida, o Jobchain ID) y 14 años o más.

1. Abre [app.dev0.jobchain.dev/agentes](https://app.dev0.jobchain.dev/agentes) y pulsa **Crear
   agente**.
2. Ponle un nombre y enciende solo lo que necesite: **Buscar trabajo**, **Ver tus candidaturas**,
   **Calendario** y **Ver el título de tus citas**.
3. Lee «Qué verá tu agente», pulsa **Lo entiendo** y confirma con tu PIN.
4. Guarda la clave (`jobs_test_…`). Se enseña **una sola vez**.

En la ficha del agente ves su gasto y lo que ha hecho, y puedes pararlo. La clave dura 30 días y la
página todavía no puede renovarla: cuando caduque, crea otro agente.

### Para una empresa

Lo crea, con su PIN, una persona **propietaria o administradora** de la empresa. Esa **persona** tiene
que estar confirmada en el registro mercantil como representante de la empresa, y la empresa necesita
un plan de pago. **Todavía no hay pantalla**: solo se puede por la API de Jobchain. Tampoco hay aún
pantalla para aprobar las propuestas del agente, y sus borradores de vacante todavía no se pueden
publicar.

Permisos con herramientas en este plugin:

- `laboral.vacantes.read`: ver vacantes y borradores.
- `laboral.vacantes.write`: crear, editar y descartar borradores de vacante.
- `social.posts.read`: ver posts, borradores, comentarios y estadísticas.
- `social.posts.write`: crear, editar y descartar borradores de post, y borrar posts publicados.
- `social.posts.publicar`: proponer la publicación de un post.

No pongas lista de IP en la clave: hoy esas claves no funcionan a través del MCP.

### En los dos casos

Tú respondes de lo que haga el agente. Dale solo los permisos que necesite: después no hay pantalla
para cambiarlos. Para darle más o menos, páralo y crea otro. La API de Jobchain permite quitar permisos
a un agente personal, pero no a uno de empresa, y nunca añadirlos. Una clave dura como mucho 30 días y
un agente, 90.

## 2. Ten la clave a mano

Al activar el plugin, Claude Code te pide la **clave del agente** (`api_key`) en un cuadro con la
entrada oculta y la guarda cifrada en su almacén de credenciales, nunca en `settings.json` ni en el
repositorio. Ningún archivo del plugin contiene la clave, y tú tampoco debes ponerla en ninguno.

- La URL del servidor va fija en el plugin (`https://apis.dev0.jobchain.dev/mcp/v1`, pruebas, hasta que
  haya producción): nada de tu entorno puede desviar la clave a otro servidor.
- El entorno de pruebas solo acepta claves `jobs_test_…`. Una `jobs_live_…` da 401.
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
2. `/jobchain:cuenta`: comprueba para quién actúa el agente, el entorno y los permisos.
3. Según el agente:
   - **Personal:** `/jobchain:empleo camarero en Viena`, y elige qué ofertas guardar. Para verlas,
     pídeselas al asistente («enséñame mis ofertas guardadas»): **todavía no hay pantalla** que las
     enseñe, ni en la app ni en la web. Para aplicar, busca la oferta en la web de Jobchain (**Buscar
     Empleo**) y confirma con tu PIN; la app solo enseña las más recientes. Si creaste tu cuenta **con
     Jobchain ID, todavía no puedes aplicar** a ofertas.
   - **De empresa:** `/jobchain:vacante camarero en Viena, 2 plazas, 14,50 €/h, viernes y sábados de
     18 a 23`, y después `/jobchain:borradores`: el borrador nuevo aparece en la lista.

## Herramientas que usa

El asistente solo ve las que permiten los permisos del agente. Los precios son para claves reales:
**con una clave de prueba (`jobs_test_…`) no se paga nada**.

| Herramienta | Permiso | Precio por llamada |
|---|---|---|
| `cuenta_ver` | ninguno | 0 € |

**Agente personal**

| Herramienta | Permiso | Precio por llamada |
|---|---|---|
| `laboral_ofertas_buscar` | `yo.laboral.ofertas.read` | 0,002 € (300 al día como mucho) |
| `laboral_oferta_ver` | `yo.laboral.ofertas.read` | 0,001 € |
| `laboral_oferta_guardar` | `yo.laboral.guardadas.write` | 0,001 € (50 al día como mucho) |
| `laboral_oferta_olvidar` | `yo.laboral.guardadas.write` | 0 € (50 al día como mucho) |
| `laboral_mis_guardadas_listar` | `yo.laboral.guardadas.read` | 0,001 € por página |
| `laboral_mis_candidaturas_listar` | `yo.laboral.candidaturas.read` | 0,001 € por página |
| `calendario_mis_citas_listar` | `yo.calendario.citas.read` (títulos: `yo.calendario.detalles.read`) | 0,001 € por página |

**Agente de empresa: vacantes**

| Herramienta | Permiso | Precio por llamada |
|---|---|---|
| `laboral_listar_vacantes` | `laboral.vacantes.read` | 0,001 € por cada 50 resultados o fracción |
| `laboral_listar_borradores_vacante` | `laboral.vacantes.read` | 0,001 € por cada 50 resultados o fracción |
| `laboral_ver_borrador_vacante` | `laboral.vacantes.read` | 0,001 € |
| `laboral_crear_borrador_vacante` | `laboral.vacantes.write` | 0,005 € |
| `laboral_editar_borrador_vacante` | `laboral.vacantes.write` | 0,005 € |
| `laboral_descartar_borrador_vacante` | `laboral.vacantes.write` | 0 € |

**Agente de empresa: posts de Social (solo texto)**

| Herramienta | Permiso | Precio por llamada |
|---|---|---|
| `social_listar_posts`, `social_listar_borradores_post`, `social_listar_comentarios` | `social.posts.read` | 0,001 € por cada 50 resultados o fracción |
| `social_ver_post`, `social_ver_borrador_post`, `social_estadisticas` | `social.posts.read` | 0,001 € |
| `social_crear_borrador_post`, `social_editar_borrador_post` | `social.posts.write` | 0,005 € |
| `social_descartar_borrador_post`, `social_retirar_post` | `social.posts.write` | 0 € |
| `social_proponer_publicacion_post` | `social.posts.publicar` | 0 €; 0,02 € cuando se publica |
| `social_listar_propuestas` | `social.posts.publicar` | 0,001 € por cada 50 resultados o fracción |
| `social_ver_propuesta` | `social.posts.publicar` | 0,001 € |
| `social_retirar_propuesta` | `social.posts.publicar` | 0 € |

Cada plan trae un crédito API al mes (Básico 5 €, Profesional 15 €, Avanzado 100 €, Corporativo
200 €): el de la empresa o, si el agente es personal, el tuyo, que comparten todos tus agentes. Cada
agente tiene además un tope fijo de 50 € al mes: no lo eliges tú. No hay saldo prepagado ni recargas.
No se cobran los errores, las llamadas rechazadas por límite ni repetir una creación con la misma
clave de idempotencia. Editar sí se cobra cada vez.

Los comandos del plugin aprueban de antemano solo herramientas de lectura. Crear, editar, guardar,
quitar y descartar te piden permiso, salvo que tú lo hayas dado antes en tu asistente.

## Si algo falla

| Lo que ves | Qué hacer |
|---|---|
| `/mcp` dice «Failed to connect» con 401 | La clave del plugin está mal, caducó, está revocada o es `jobs_live_…`. Revísala desde `/plugin` y, si hace falta, consigue otra (punto 1). |
| Faltan herramientas | Al agente le falta ese permiso, o es del otro tipo (personal o de empresa). `/jobchain:cuenta` lo dice. |
| `agent_billing_blocked` (402) | Se acabó el crédito del mes o el tope del agente. Vuelve el día 1 del mes siguiente (UTC). Si es el crédito del plan, subir de plan lo desbloquea en unos minutos. |
| `rate_limit_reached` o `agent_key_rate_limited` (429) | Demasiadas llamadas por minuto. El asistente espera y reintenta. |
| `daily_limit_reached` | Agente personal: se acabó el tope del día. Vuelve a las 00:00 UTC. |
| `feature_not_enabled` (423) | Esa función está apagada en este entorno. Reintentar no sirve. |
| `content_violation` | Agente de empresa: el texto del post incumple las normas. Cambia el texto. |
| `upstream_unreachable` (503) | Jobchain no responde. El asistente espera y reintenta sin duplicar nada. |

Para ver la configuración sin enseñar la clave: `claude mcp get plugin:jobchain:jobchain` (la
cabecera sale como `[REDACTED]`).

## Desarrollo

Desde la raíz del repositorio:

```sh
claude plugin validate ./plugins/jobchain   # formato del plugin (comando oficial)
claude plugin validate .                    # catálogo
```

Las herramientas viven en el servidor, no aquí. Si cambia una herramienta, un permiso o un precio,
actualiza `skills/usar-jobchain/SKILL.md`, `skills/cuenta/SKILL.md` y la tabla de este README. Sube la
versión en `plugin.json` y en `.claude-plugin/plugin.json`: tienen que ser iguales.

## Fuentes

- Herramientas, permisos, precios, crédito por plan y límites: los del código de Jobchain, consultado
  el 16-dic-2026. Si otro documento dice otra cosa, manda el código.
- Documentación oficial de Claude Code, consultada el 12-dic-2026:
  - Manifiesto del plugin: https://code.claude.com/docs/en/plugins-reference
  - Componentes (skills, comandos, servidores MCP): https://code.claude.com/docs/en/plugins/components.md
  - Marketplaces: https://code.claude.com/docs/en/plugin-marketplaces y https://code.claude.com/docs/en/plugins/host-marketplace
  - Instalar plugins: https://code.claude.com/docs/en/plugins/install
  - MCP, variables `${VAR}` y `${VAR:-defecto}` en `.mcp.json` y variables de credenciales: https://code.claude.com/docs/en/mcp
  - Skills (frontmatter, `$ARGUMENTS`, `allowed-tools`): https://code.claude.com/docs/en/skills
