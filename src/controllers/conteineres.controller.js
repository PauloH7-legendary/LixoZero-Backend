
import {
  criarConteiner,
  listarConteineres,
  obterConteinerPorId,
  atualizarConteiner,
  excluirConteiner
} from "../services/conteineres.service.js";

// POST - Cadastrar contêiner
export async function cadastrarConteiner(req, res) {
  try {
    const {
      nome_rua,
      dia_semana,
      tipo_residuo,
      dados_geojson
    } = req.body ?? {};

    // Validar campos obrigatórios.
    if (
      typeof nome_rua !== "string" ||
      typeof dia_semana !== "string" ||
      typeof tipo_residuo !== "string" ||
      !nome_rua.trim() ||
      !dia_semana.trim() ||
      !tipo_residuo.trim() ||
      dados_geojson === undefined ||
      dados_geojson === null
    ) {
      return res.status(400).json({
        message: "Todos os campos obrigatórios devem ser preenchidos."
      });
    }

    // Validar o conteúdo GeoJSON.
    let geojson;

    try {
      geojson = typeof dados_geojson === "string"
        ? JSON.parse(dados_geojson)
        : dados_geojson;
    } catch {
      return res.status(400).json({
        message: "Os dados geográficos devem conter um JSON válido."
      });
    }

    const coordenadas = geojson?.coordinates;

    if (
      geojson?.type !== "Point" ||
      !Array.isArray(coordenadas) ||
      coordenadas.length !== 2 ||
      !Number.isFinite(coordenadas[0]) ||
      !Number.isFinite(coordenadas[1]) ||
      coordenadas[0] < -180 ||
      coordenadas[0] > 180 ||
      coordenadas[1] < -90 ||
      coordenadas[1] > 90
    ) {
      return res.status(400).json({
        message: "Informe um GeoJSON Point válido, com longitude e latitude."
      });
    }

    // Criar o contêiner no banco de dados.
    const conteiner = await criarConteiner({
      nome_rua: nome_rua.trim(),
      dia_semana: dia_semana.trim(),
      tipo_residuo: tipo_residuo.trim(),
      dados_geojson: JSON.stringify(geojson)
    });

    return res.status(201).json({
      message: "Contêiner cadastrado com sucesso!",
      conteiner
    });

  } catch (error) {
    console.error("Erro ao cadastrar contêiner:", error);

    return res.status(500).json({
      message: "Erro interno ao cadastrar contêiner."
    });
  }
}

// GET - Listar todos os contêineres
export async function listarTodosConteineres(req, res) {
  try {
    const conteineres = await listarConteineres();

    return res.status(200).json({
      total: conteineres.length,
      conteineres
    });

  } catch (error) {
    console.error("Erro ao listar contêineres:", error);

    return res.status(500).json({
      message: "Erro interno ao listar contêineres."
    });
  }
}

// GET /:id - Buscar contêiner por ID
export async function buscarConteinerPorId(req, res) {
  const id = Number(req.params.id);

  // Validar o identificador.
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "Informe um ID válido."
    });
  }

  try {
    const conteiner = await obterConteinerPorId(id);

    if (!conteiner) {
      return res.status(404).json({
        message: "Contêiner não encontrado."
      });
    }

    return res.status(200).json({
      conteiner
    });

  } catch (error) {
    console.error("Erro ao buscar contêiner:", error);

    return res.status(500).json({
      message: "Erro interno ao buscar contêiner."
    });
  }
}


 // PUT /:id - Atualizar contêiner
export async function atualizarDadosConteiner(req, res) {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "Informe um ID válido."
    });
  }

  try {
    const {
      nome_rua,
      dia_semana,
      tipo_residuo,
      dados_geojson
    } = req.body ?? {};

    // Validar os campos obrigatórios.
    if (
      typeof nome_rua !== "string" ||
      typeof dia_semana !== "string" ||
      typeof tipo_residuo !== "string" ||
      !nome_rua.trim() ||
      !dia_semana.trim() ||
      !tipo_residuo.trim() ||
      dados_geojson === undefined ||
      dados_geojson === null
    ) {
      return res.status(400).json({
        message: "Todos os campos obrigatórios devem ser preenchidos."
      });
    }

    // Validar o GeoJSON.
    let geojson;

    try {
      geojson = typeof dados_geojson === "string"
        ? JSON.parse(dados_geojson)
        : dados_geojson;
    } catch {
      return res.status(400).json({
        message: "Os dados geográficos devem conter um JSON válido."
      });
    }

    const coordenadas = geojson?.coordinates;

    if (
      geojson?.type !== "Point" ||
      !Array.isArray(coordenadas) ||
      coordenadas.length !== 2 ||
      !Number.isFinite(coordenadas[0]) ||
      !Number.isFinite(coordenadas[1]) ||
      coordenadas[0] < -180 ||
      coordenadas[0] > 180 ||
      coordenadas[1] < -90 ||
      coordenadas[1] > 90
    ) {
      return res.status(400).json({
        message: "Informe um GeoJSON Point válido."
      });
    }

    // Verificar se o contêiner existe.
    const existente = await obterConteinerPorId(id);

    if (!existente) {
      return res.status(404).json({
        message: "Contêiner não encontrado."
      });
    }

    // Atualizar os dados.
    const conteiner = await atualizarConteiner(id, {
      nome_rua: nome_rua.trim(),
      dia_semana: dia_semana.trim(),
      tipo_residuo: tipo_residuo.trim(),
      dados_geojson: JSON.stringify(geojson)
    });

    return res.status(200).json({
      message: "Contêiner atualizado com sucesso!",
      conteiner
    });

  } catch (error) {
    console.error("Erro ao atualizar contêiner:", error);

    return res.status(500).json({
      message: "Erro interno ao atualizar contêiner."
    });
  }
}

// DELETE /:id - Excluir contêiner
export async function excluirDadosConteiner(req, res) {
  const id = Number(req.params.id);

  // Validar o identificador.
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "Informe um ID válido."
    });
  }

  try {
    // Verificar se o contêiner existe.
    const existente = await obterConteinerPorId(id);

    if (!existente) {
      return res.status(404).json({
        message: "Contêiner não encontrado."
      });
    }

    // Excluir o contêiner.
    await excluirConteiner(id);

    return res.status(200).json({
      message: "Contêiner excluído com sucesso!"
    });

  } catch (error) {
    console.error("Erro ao excluir contêiner:", error);

    return res.status(500).json({
      message: "Erro interno ao excluir contêiner."
    });
  }
}