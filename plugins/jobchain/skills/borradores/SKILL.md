---
description: Lista los borradores de vacante de la empresa en Jobchain Laboral y, si el usuario lo pide, descarta los que elija (laboral_listar_borradores_vacante, laboral_descartar_borrador_vacante). Solo para agentes de empresa. Úsala para revisar, limpiar o buscar borradores de vacante.
argument-hint: "[descartados | propuestos | publicados]"
allowed-tools: mcp__plugin_jobchain_jobchain__laboral_listar_borradores_vacante mcp__plugin_jobchain_jobchain__laboral_ver_borrador_vacante
---

# Borradores de vacante: listar y descartar

Lo que dio el usuario: $ARGUMENTS

Aplica las reglas de la skill `usar-jobchain`. Esta skill es **solo para agentes de empresa**: si
`cuenta_ver` dice `para: "persona"`, dilo y para. Listar necesita `laboral.vacantes.read`; descartar,
`laboral.vacantes.write`.

## 1. Lista

- Llama a `laboral_listar_borradores_vacante` con `limit: 50` y `status: "draft"`. Si el usuario
  escribió «descartados», usa `status: "discarded"`; si escribió «propuestos» o «publicados»,
  `"proposed"` o `"published"`. Esos tres son solo para consultar: no se pueden editar ni descartar.
- Si la respuesta trae `nextCursor` distinto de `null`, pregunta antes de pedir la página siguiente
  (pasando ese `cursor`): cada página cuesta 0,001 € por cada 50 resultados.
- Enseña una tabla corta: número de fila, `rol`, `id`, `createdAt` (fecha legible) y `status`. Si
  no hay ninguno, dilo y ofrece `/jobchain:vacante`.
- Para ver un borrador entero, usa `laboral_ver_borrador_vacante` con su `draftId`.

## 2. Descartar (solo si el usuario lo pide)

1. Pregunta cuáles (por número de fila o por `id`). Nunca descartes «todos» sin que el usuario lo
   diga con esas palabras.
2. Enseña la lista exacta (`rol` + `id`) y avisa: **descartar es definitivo**; el borrador no se
   puede editar ni recuperar. Espera un «sí» explícito.
3. Llama a `laboral_descartar_borrador_vacante` con cada `draftId`, uno detrás de otro (nunca en
   paralelo). Descartar no cuesta nada y funciona aunque el crédito API esté agotado.
4. Resume qué se descartó y qué falló, con la clave `error` de cada fallo
   (`job_draft_not_found`, `job_draft_not_editable`…). `job_draft_not_editable` sale también si el
   borrador está propuesto: para descartarlo, antes hay que retirar su propuesta.
