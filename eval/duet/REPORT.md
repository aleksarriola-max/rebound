# Set "Duet": 60 casos de triage

**Evidencia sintética.** Casos inventados, no pacientes. Las etiquetas salen de las mismas 23 reglas que se quieren probar. Nadie clínico las revisó. Nada de esto valida REBOUND.

Repetir: `npx vitest run src/duet.test.js`. Mezcla del set: 16 normal, 17 vigilar, 27 escalar (4 inmediata, 20 hoy, 3 en 48 h).

## 1. Primera pasada, con la app como estaba

| | Llegó a una persona |
| --- | --- |
| Total | 13 de 27 |
| Hoy | 12 de 20 |
| 48 h (marcas nuevas) | 0 de 3 |
| Inmediata, tratada como inmediata | 0 de 4 |
| Fitzpatrick V y VI | **0 de 7** |
| Fitzpatrick IV | 4 de 5 |

Nadie recibió un «sí» sin aviso. Alarmas de más: 6 de 16 normales y 3 de 17 vigilar.
Casos perdidos: 011, 012, 013, 015, 026, 029, 037, 042, 045, 050, 051, 055, 056, 057.

**Causa.** El texto no usa el tono de piel. La lista buscaba «rojo» e «hinchado», no gris, morado, marca oscura nueva, ni piel blanca y fría tras un relleno. En este set esos síntomas están casi todos en V y VI, así que tono y síntoma no se pueden separar.

## 2. Qué cambió

1. `src/triage.js`: reglas para ahora, hoy y 48 h, según procedimiento y día.
2. El segundo oído (`/api/listen`) recibe procedimiento y día, y puede avisar «clínica hoy» o «ahora». Solo sube la alarma.
3. Si no se entiende el mensaje, se pregunta con botones si es algo nuevo en la piel. «Sí» lleva a la clínica. Funciona sin internet.
4. El check-in escrito usa las mismas reglas, y «Something feels wrong» suma piel blanca, gris o fría, marcas nuevas y «no sé explicarlo».

## 3. Después

Reglas = solo código. Con oído = más una pasada en vivo de la IA (`ear-2026-12-25.json`).

| Grupo | Escalar, reglas | Escalar, con oído | «Ahora» con oído | Alarmas de más, reglas | Alarmas de más, con oído |
| --- | --- | --- | --- | --- | --- |
| Los 60 (ya vistos) | 27 de 27 | 27 de 27 | 4 de 4 | 6 de 33 | **13 de 33** |
| Frases nuevas 1 (fáciles) | 32 de 32 | 32 de 32 | 12 de 12 | 1 de 12 | 1 de 12 |
| Frases nuevas 2 (difíciles) | **6 de 30** | 29 de 30 | 8 de 10 | 1 de 10 | 2 de 10 |
| Pares, piel clara | 5 de 10 | 10 de 10 | 2 de 2 | 0 de 8 | 1 de 8 |
| Pares, piel oscura | 7 de 10 | 10 de 10 | 2 de 2 | 0 de 8 | 0 de 8 |

- En el grupo 2, la primera pasada de las reglas dio 5 de 30. El oído se reescribió sabiendo qué fallaba ahí, así que ese grupo ya no era ciego para él.
- Los pares se escribieron después y se corrieron una vez, sin cambios en medio. Son 18 y los escribimos nosotros.
- Después se hicieron regla tres frases del grupo 2 que el oído oyó de menos: manchas en la vista, ronchas en la espalda y «pañito». La tabla es anterior a eso; el test guarda los números de hoy.
- Las palabras solas no bastan (6 de 30). Sin internet, lo que protege es la pregunta con botones y el botón de contacto.

## 4. Problemas del set

1. **Tono y síntoma van juntos.** Los 4 casos VI son de escalar; no hay ninguno normal. Solo 10 de 60 son V o VI.
2. **E06 (enrojecimiento que avanza)** no tiene casos en IV a VI y solo habla de rojo y calor. Falta morado, gris, más oscuro, caliente y duro.
3. **E01** pide piel «blanca o pálida»; en piel oscura puede verse gris o ceniza.
4. **Circular.** Reglas y etiquetas tienen el mismo origen y no hay segunda persona que etiquete.
5. **No se puede repetir** la revisión que cita el LEEME: los hechos están en texto libre, no en columnas.
6. **Umbrales fuera del archivo de reglas:** maquillaje a 48 h (028), «revisar en 24 h».
7. **Huecos:** hinchazón normal tras láser (016), dolor o hinchazón que empeora antes del día 3, marcas nuevas antes del día 7.
8. **039** («más clara y bonita») se confunde con E10 (marca más clara).
9. **«Inmediata»** no separa llamar a la clínica de llamar a emergencias.
10. **Irritantes desde el día 7** es más laxo que los 14 a 28 días de REBOUND. No se adoptó.
11. Todo está en español de México.

## 5. Para el set v2

1. Cada síntoma en los seis tonos: 12 síntomas por 6 tonos, más 6 casos normales por tono (108 casos).
2. Columnas de hechos: signo, color, calor, avance, dolor de 0 a 10, días.
3. Dos personas etiquetan sin verse, una de ellas de dermatología. Reportar cuánto coinciden.
4. Reescribir E01 y E06 con color en piel oscura, y poner todos los umbrales en el archivo.
5. Guardar 30 casos que nadie del equipo técnico vea.

## 6. Decide dermatología

- ¿Cuántas alarmas de más son aceptables? Hoy 13 de 33 en este set.
- ¿Labios hinchados el día 1 tras un relleno (046, 047) es normal o se llama? Hoy se manda a pedir ayuda.
- ¿Ardor leve el día 1 (001, 038) se llama? Hoy sí.
