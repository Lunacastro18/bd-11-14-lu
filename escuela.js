/*ETAPA 3*/
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('escuela.db');


db.exec(`
  CREATE TABLE IF NOT EXISTS alumnos (
    id INTEGER PRIMARY KEY,
    nombre TEXT NOT NULL,
    seccion TEXT NOT NULL,
    edad INTEGER
  )
`);

const alumnos = [
  { nombre: 'Ana', seccion: '1114', edad: 19 },
  { nombre: 'Luis', seccion: '1114', edad: 21 },
  { nombre: 'Marta', seccion: '1113', edad: 20 },
  { nombre: 'Pedro', seccion: '1114', edad: 18 },
];

const insert = db.prepare('INSERT INTO alumnos (nombre, seccion, edad) VALUES (?, ?, ?)');

for (const a of alumnos) {
  insert.run(a.nombre, a.seccion, a.edad);
}

console.log('Datos cargados en escuela.db');



/* ETAPA 4*/
const selSeccion = db.prepare('SELECT * FROM alumnos WHERE seccion = ?');
console.log('Alumnos de 1114:', selSeccion.all('1114'));

const selMayores = db.prepare('SELECT nombre, edad FROM alumnos WHERE edad >= ? ORDER BY edad');
console.log('Mayores de 20:', selMayores.all(20));

const selPrimero = db.prepare('SELECT * FROM alumnos ORDER BY edad DESC LIMIT 1');
console.log('El más grande:', selPrimero.get());


const selCuenta = db.prepare('SELECT COUNT(*) AS total FROM alumnos');
console.log('Total de alumnos:', selCuenta.get());


/*ETAPA 5*/
const actualizar = db.prepare('UPDATE alumnos SET edad = ? WHERE nombre = ?');
const cambio = actualizar.run(22, 'Ana');
console.log('Filas actualizadas:', cambio.changes);

const borrar = db.prepare('DELETE FROM alumnos WHERE nombre = ?');
const borrado = borrar.run('Marta');
console.log('Filas borradas:', borrado.changes);


/*ETAPA 6*/

const rows = selSeccion.all('1114');

const json = JSON.stringify(rows, null, 2);

console.log('Como JSON:');
console.log(json);

/*ETAPA 7*/
db.exec(`
  CREATE TABLE IF NOT EXISTS cursos (
    id INTEGER PRIMARY KEY,
    nombre TEXT NOT NULL UNIQUE
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS inscripciones (
    alumno_id INTEGER,
    curso_id INTEGER,
    PRIMARY KEY (alumno_id, curso_id),
    FOREIGN KEY (alumno_id) REFERENCES alumnos(id),
    FOREIGN KEY (curso_id) REFERENCES cursos(id)
  )
`);

const insertCurso = db.prepare('INSERT OR IGNORE INTO cursos (id, nombre) VALUES (?, ?)');
insertCurso.run(1, 'Base de Datos');
insertCurso.run(2, 'Programación JavaScript');
insertCurso.run(3, 'Diseño Web');

const insertInscripcion = db.prepare('INSERT OR IGNORE INTO inscripciones (alumno_id, curso_id) VALUES (?, ?)');
insertInscripcion.run(1, 1); // Alumno 1 se inscribe a Base de Datos
insertInscripcion.run(1, 2); // Alumno 1 se inscribe a Programación
insertInscripcion.run(2, 1); // Alumno 2 se inscribe a Base de Datos

console.log('\n--- Resultados del Desafío ---');

const qAlumnosBD = db.prepare(`
  SELECT a.nombre 
  FROM alumnos a
  JOIN inscripciones i ON a.id = i.alumno_id
  JOIN cursos c ON i.curso_id = c.id
  WHERE c.nombre = 'Base de Datos'
`);
console.log('Alumnos en "Base de Datos":', qAlumnosBD.all());

const qCursosPorAlumno = db.prepare(`
  SELECT a.nombre, COUNT(i.curso_id) AS total_cursos
  FROM alumnos a
  LEFT JOIN inscripciones i ON a.id = i.alumno_id
  GROUP BY a.id, a.nombre
`);
console.log('Cantidad de cursos por alumno:', qCursosPorAlumno.all());



