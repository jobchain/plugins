---
description: Crea, de forma guiada, un BORRADOR de vacante de la empresa en Jobchain Laboral (laboral_crear_borrador_vacante). Solo para agentes de empresa. Úsala cuando una empresa quiera preparar una vacante en Jobchain; para buscar trabajo, usa la skill empleo.
argument-hint: "[descripción libre: puesto, ciudad, salario, horario…]"
allowed-tools: mcp__plugin_jobchain_jobchain__cuenta_ver
---

# Crear un borrador de vacante en Jobchain

Lo que dio el usuario: $ARGUMENTS

Antes de nada, aplica las reglas de la skill `usar-jobchain` (para quién actúas, idempotencia, nunca
dinero, la clave no se toca). Esta skill es **solo para agentes de empresa**: si `cuenta_ver` dice
`para: "persona"`, explica que un agente personal no crea vacantes y para. La herramienta es `laboral_crear_borrador_vacante` y necesita el permiso
`laboral.vacantes.write`. Si no la ves entre tus herramientas, llama a `cuenta_ver`, enseña los
permisos y explica que falta ese: hace falta otro agente que lo tenga.

## 1. Reúne los datos

Saca de lo que dio el usuario todo lo que puedas y **pregunta solo lo que falte**, de una vez y en
una lista corta. Campos (todos obligatorios salvo `benefits`):

| Campo | Regla | Ejemplo |
|---|---|---|
| `rol` | Puesto, 1-120 caracteres | «Camarero/a de sala» |
| `category` | Categoría, 1-80 | «Hostelería» |
| `description` | 1-5000 caracteres | Qué hará la persona, dónde y con quién |
| `requirements` | Lista, hasta 30, cada uno ≤300 | `["Alemán B1", "Experiencia de 1 año"]` |
| `benefits` | Opcional. Lista, hasta 20, cada uno ≤80 | `["Comida incluida"]` |
| `language` | Idiomas, 1-10 códigos | `["de", "en"]` |
| `positions` | Plazas, entero 1-100 | `2` |
| `type` | `full_time`, `part_time`, `freelance` o `internship` | `part_time` |
| `scheduleType` | `recurring` (semanal) o `one-time` | `recurring` |
| `duration` | `temporary` o `permanent` | `permanent` |
| `salaryPerHour` | Euros por hora, en TEXTO con punto decimal, mayor que 0 | `"14.50"` |
| `schedule.startDate` | Fecha ISO 8601 | `"2027-01-15"` |
| `schedule.endDate` | Opcional, fecha ISO 8601 | `"2027-06-30"` |
| `schedule.days` | Hasta 7 días (`monday`…`sunday`), cada uno con hasta 6 franjas `{ start, finish }` en **minutos desde las 00:00** (9:00 = 540, 17:30 = 1050, máximo 1439) | `[{ "day": "friday", "timeSlots": [{ "start": 1080, "finish": 1380 }] }]` |
| `locationType` | `presential`, `online`, `both`, `to_location` o `flexible` | `presential` |
| `location` | `{ "type": "Point", "coordinates": [longitud, latitud] }`: **longitud primero** | Viena centro ≈ `[16.3738, 48.2082]` |

- No mandes ningún campo más: la herramienta rechaza los que no están en la tabla (no hay
  imágenes ni promoción en esta versión).
- Coordenadas: si el usuario solo da una ciudad o una dirección, propón unas aproximadas, **dilo**
  y pide confirmación. Nunca las inventes en silencio.
- Salario: si el usuario lo da al mes o al año, haz la cuenta a la vista y pide confirmación.

## 2. Confirma

Enseña un resumen legible (puesto, plazas, salario por hora, horario en horas normales, lugar,
fechas) y la clave de idempotencia que vas a usar. Recuerda que crear un borrador cuesta 0,005 € del
crédito API (nada, con una clave de prueba) y que **no se publica**. Espera un «sí» explícito.

## 3. Crea

Llama a `laboral_crear_borrador_vacante` con los campos y con `claveIdempotencia` nueva, p. ej.
`vacante-<AAAAMMDD>-<puesto-ciudad>-<nn>`. Si falla por tiempo, 429 o 503, reintenta con la MISMA
clave (reglas en `usar-jobchain`). Si contesta `invalid_parameter`, corrige el campo que dicen
`detalles` y vuelve al paso 2.

## 4. Informa

Di el identificador (`borrador.id`), el estado (`draft`) y si ya existía (`yaExistia`). Termina con:
«Es un borrador: no está publicado y solo lo ve la empresa. En el entorno de pruebas, los borradores
de un agente todavía no se pueden publicar.» Ofrece editarlo (`laboral_editar_borrador_vacante`, solo los campos que cambian) o
listarlo con `/jobchain:borradores`.
