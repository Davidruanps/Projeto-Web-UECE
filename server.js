require('dotenv').config();
const mysql = require('mysql2');

const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: process.env.DB_SSL === 'true'
    ? { rejectUnauthorized: false } : false,
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0
});

db.getConnection((err, connection) => {
    if (err) {
        console.error('Erro ao conectar ao banco de dados:', err);
        return;
    }
    console.log('Conectado ao banco de dados MySQL');
});


const express = require('express');


const app = express();
const port = 3000;

app.use(express.json());
app.use(express.static('public'));



// ROTAS GET
app.get('/alunos', (req, res) => {
  const query = 'SELECT * FROM alunos';
  db.query(query, (err, results) => {
    if (err) {
      console.error('Erro ao buscar alunos:', err);
      res.status(500).send('Erro ao buscar alunos');
      return;
    }
    res.json(results);
  });
});

app.get('/professores', (req, res) => {
  const query = 'SELECT * FROM professores';
  db.query(query, (err, results) => {
    if (err) {
      console.error('Erro ao buscar professores:', err);
      res.status(500).send('Erro ao buscar professores');
      return;
    }
    res.json(results);
  });
});

app.get('/turmas', (req, res) => {
  const query = 'SELECT * FROM turmas';
  db.query(query, (err, results) => {
    if (err) {
      console.error('Erro ao buscar turmas:', err);
      res.status(500).send('Erro ao buscar turmas');
      return;
    }
    res.json(results);
  });
});

app.get('/matriculas', (req, res) => {
  const query = 'SELECT * FROM matriculas';
  db.query(query, (err, results) => {
    if (err) {
      console.error('Erro ao buscar matriculas:', err);
      res.status(500).send('Erro ao buscar matriculas');
      return;
    }
    res.json(results);
  });
});

// ROTAS POST
app.post('/professores', (req, res) => {
  const { nome, email, especialidade = null, ativo = 1 } = req.body;
  const query = 'INSERT INTO professores (nome, email, especialidade, ativo) VALUES (?, ?, ?, ?)';
  db.query(query, [nome, email, especialidade, ativo], (err, results) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        res.status(409).send('Já existe um professor com esse e-mail');
        return;
      }
      console.error('Erro ao inserir professor:', err);
      res.status(500).send('Erro ao inserir professor');
      return;
    }
    res.status(201).json('Cadastro de professor realizado com sucesso!');
  });
});

app.post('/alunos', (req, res) => {
  const { matricula, nome, email, curso, ativo = 1 } = req.body;
  const query = 'INSERT INTO alunos (matricula, nome, email, curso, ativo) VALUES (?, ?, ?, ?, ?)';
  db.query(query, [matricula, nome, email, curso, ativo], (err, results) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        res.status(409).send('Matrícula ou e-mail de aluno já cadastrado');
        return;
      }
      console.error('Erro ao inserir aluno:', err);
      res.status(500).send('Erro ao inserir aluno');
      return;
    }
    res.status(201).json('Cadastro de aluno realizado com sucesso!');
  });
});

app.post('/turmas', (req, res) => {
  const { codigo, nome, periodo, professor_id = null, sala = null } = req.body;
  const query = 'INSERT INTO turmas (codigo, nome, periodo, professor_id, sala) VALUES (?, ?, ?, ?, ?)';
  db.query(query, [codigo, nome, periodo, professor_id, sala], (err, results) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        res.status(409).send('Já existe uma turma com esse código');
        return;
      }
      if (err.code === 'ER_NO_REFERENCED_ROW_2') {
        res.status(400).send('Professor informado não existe');
        return;
      }
      console.error('Erro ao inserir turma:', err);
      res.status(500).send('Erro ao inserir turma');
      return;
    }
    res.status(201).json('Cadastro de turma realizado com sucesso!');
  });
});

app.post('/matriculas', (req, res) => {
  const {
    aluno_id,
    turma_id,
    nota_final = null,
    frequencia_pct = null,
    status = 'CURSANDO',
    observacao = null,
    data_matricula = null
  } = req.body;
  const query = `
    INSERT INTO matriculas
      (aluno_id, turma_id, nota_final, frequencia_pct, status, observacao, data_matricula)
    VALUES (?, ?, ?, ?, ?, ?, COALESCE(?, CURRENT_DATE))
  `;
  db.query(
    query,
    [aluno_id, turma_id, nota_final, frequencia_pct, status, observacao, data_matricula],
    (err, results) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          res.status(409).send('Aluno já matriculado nessa turma');
          return;
        }
        if (err.code === 'ER_NO_REFERENCED_ROW_2') {
          res.status(400).send('Aluno ou turma informada não existe');
          return;
        }
        console.error('Erro ao inserir matricula:', err);
        res.status(500).send('Erro ao inserir matricula');
        return;
      }
      res.status(201).json('Cadastro de matricula realizado com sucesso!');
    }
  );
});

// ROTAS PUT
app.put('/professores/:id', (req, res) => {
  const { id } = req.params;
  const { nome, email, especialidade = null, ativo = 1 } = req.body;
  const query = 'UPDATE professores SET nome = ?, email = ?, especialidade = ?, ativo = ? WHERE id = ?';
  db.query(query, [nome, email, especialidade, ativo, id], (err, results) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        res.status(409).send('Já existe um professor com esse e-mail');
        return;
      }
      console.error('Erro ao atualizar professor:', err);
      res.status(500).send('Erro ao atualizar professor');
      return;
    }
    res.json('Atualização de professor realizada com sucesso!');
  });
});

app.put('/alunos/:id', (req, res) => {
  const { id } = req.params;
  const { matricula, nome, email, curso, ativo = 1 } = req.body;
  const query = 'UPDATE alunos SET matricula = ?, nome = ?, email = ?, curso = ?, ativo = ? WHERE id = ?';
  db.query(query, [matricula, nome, email, curso, ativo, id], (err, results) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        res.status(409).send('Matrícula ou e-mail de aluno já cadastrado');
        return;
      }
      console.error('Erro ao atualizar aluno:', err);
      res.status(500).send('Erro ao atualizar aluno');
      return;
    }
    res.json('Atualização de aluno realizada com sucesso!');
  });
});

app.put('/turmas/:id', (req, res) => {
  const { id } = req.params;
  const { codigo, nome, periodo, professor_id = null, sala = null } = req.body;
  const query = 'UPDATE turmas SET codigo = ?, nome = ?, periodo = ?, professor_id = ?, sala = ? WHERE id = ?';
  db.query(query, [codigo, nome, periodo, professor_id, sala, id], (err, results) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        res.status(409).send('Já existe uma turma com esse código');
        return;
      }
      if (err.code === 'ER_NO_REFERENCED_ROW_2') {
        res.status(400).send('Professor informado não existe');
        return;
      }
      console.error('Erro ao atualizar turma:', err);
      res.status(500).send('Erro ao atualizar turma');
      return;
    }
    res.json('Atualização de turma realizada com sucesso!');
  });
});

app.put('/matriculas/:id', (req, res) => {
  const { id } = req.params;
  const {
    aluno_id,
    turma_id,
    nota_final = null,
    frequencia_pct = null,
    status = 'CURSANDO',
    observacao = null,
    data_matricula = null
  } = req.body;
  const query = `
    UPDATE matriculas
    SET aluno_id = ?,
        turma_id = ?,
        nota_final = ?,
        frequencia_pct = ?,
        status = ?,
        observacao = ?,
        data_matricula = COALESCE(?, data_matricula)
    WHERE id = ?
  `;
  db.query(
    query,
    [aluno_id, turma_id, nota_final, frequencia_pct, status, observacao, data_matricula, id],
    (err, results) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          res.status(409).send('Aluno já matriculado nessa turma');
          return;
        }
        if (err.code === 'ER_NO_REFERENCED_ROW_2') {
          res.status(400).send('Aluno ou turma informada não existe');
          return;
        }
        console.error('Erro ao atualizar matricula:', err);
        res.status(500).send('Erro ao atualizar matricula');
        return;
      }
      res.json('Atualização de matricula realizada com sucesso!');
    }
  );
});

// ROTAS DELETE
app.delete('/professores/:id', (req, res) => {
  const { id } = req.params;
  const query = 'DELETE FROM professores WHERE id = ?';
  db.query(query, [id], (err, results) => {
    if (err) {
      console.error('Erro ao deletar professor:', err);
      res.status(500).send('Erro ao deletar professor');
      return;
    }
    res.json('Exclusão de professor realizada com sucesso!');
  });
});

app.delete('/alunos/:id', (req, res) => {
  const { id } = req.params;
  const query = 'DELETE FROM alunos WHERE id = ?';
  db.query(query, [id], (err, results) => {
    if (err) {
      console.error('Erro ao deletar aluno:', err);
      res.status(500).send('Erro ao deletar aluno');
      return;
    }
    res.json('Exclusão de aluno realizada com sucesso!');
  });
});

app.delete('/turmas/:id', (req, res) => {
  const { id } = req.params;
  const query = 'DELETE FROM turmas WHERE id = ?';
  db.query(query, [id], (err, results) => {
    if (err) {
      console.error('Erro ao deletar turma:', err);
      res.status(500).send('Erro ao deletar turma');
      return;
    }
    res.json('Exclusão de turma realizada com sucesso!');
  });
});

app.delete('/matriculas/:id', (req, res) => {
  const { id } = req.params;
  const query = 'DELETE FROM matriculas WHERE id = ?';
  db.query(query, [id], (err, results) => {
    if (err) {
      console.error('Erro ao deletar matricula:', err);
      res.status(500).send('Erro ao deletar matricula');
      return;
    }
    res.json('Exclusão de matricula realizada com sucesso!');
  });
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});