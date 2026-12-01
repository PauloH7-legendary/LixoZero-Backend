import {
  criarRotaColeta,
  listarRotasColeta,
  obterRotaColetaPorId,
  atualizarRotaColeta,
  excluirRotaColeta
} from "../services/rotasColeta.service.js";

// Valida os dados geográficos de uma rota.
function validarGeoJSON(geojson) {
  try {
    if (typeof geojson === "string") {
      geojson = JSON.parse(geojson);
    }

    if (
      !geojson ||
      geojson.type !== "LineString" ||
      !Array.isArray(geojson.coordinates) ||
      geojson.coordinates.length < 2
    ) {
      return null;
    }

    const coordenadasValidas = geojson.coordinates.every(
      (coordenada) => {
        if (
          !Array.isArray(coordenada) ||
          coordenada.length !== 2
        ) {
          return false;
        }

        const [longitude, latitude] = coordenada;

        return (
          Number.isFinite(longitude) &&
          Number.isFinite(latitude) &&
          longitude >= -180 &&
          longitude <= 180 &&
          latitude >= -90 &&
          latitude <= 90
        );
      }
    );

    return coordenadasValidas ? geojson : null;

  } catch {
    return null;
  }
}

// Cadastra uma nova rota de coleta.
export async function cadastrarRotaColeta(req, res) {
  try {
    const {
      nome_rua,
      dia_semana,
      tipo_residuo,
      dados_geojson
    } = req.body;

    if (
      typeof nome_rua !== "string" ||
      !nome_rua.trim() ||
      typeof dia_semana !== "string" ||
      !dia_semana.trim() ||
      typeof tipo_residuo !== "string" ||
      !tipo_residuo.trim() ||
      !dados_geojson
    ) {
      return res.status(400).json({
        message: "Todos os campos obrigatórios devem ser preenchidos."
      });
    }

    const geojson = validarGeoJSON(dados_geojson);

    if (!geojson) {
      return res.status(400).json({
        message: "Informe um GeoJSON LineString válido, com pelo menos duas coordenadas."
      });
    }

    const rota = await criarRotaColeta({
      nome_rua: nome_rua.trim(),
      dia_semana: dia_semana.trim(),
      tipo_residuo: tipo_residuo.trim(),
      dados_geojson: JSON.stringify(geojson)
    });

    return res.status(201).json({
      message: "Rota de coleta cadastrada com sucesso!",
      rota
    });

  } catch (error) {
    console.error("Erro ao cadastrar rota:", error);

    return res.status(500).json({
      message: "Erro interno ao cadastrar rota de coleta."
    });
  }
}

// Lista todas as rotas de coleta.
export async function listarTodasRotasColeta(req, res) {
  try {
    const rotas = await listarRotasColeta();

    return res.status(200).json({
      total: rotas.length,
      rotas
    });

  } catch (error) {
    console.error("Erro ao listar rotas:", error);

    return res.status(500).json({
      message: "Erro interno ao listar rotas de coleta."
    });
  }
}

// Busca uma rota pelo ID.
export async function buscarRotaColetaPorId(req, res) {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Informe um ID válido."
      });
    }

    const rota = await obterRotaColetaPorId(id);

    if (!rota) {
      return res.status(404).json({
        message: "Rota de coleta não encontrada."
      });
    }

    return res.status(200).json(rota);

  } catch (error) {
    console.error("Erro ao buscar rota:", error);

    return res.status(500).json({
      message: "Erro interno ao buscar rota de coleta."
    });
  }
}

// Atualiza os dados de uma rota.
export async function atualizarDadosRotaColeta(req, res) {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Informe um ID válido."
      });
    }

    const {
      nome_rua,
      dia_semana,
      tipo_residuo,
      dados_geojson
    } = req.body;

    if (
      typeof nome_rua !== "string" ||
      !nome_rua.trim() ||
      typeof dia_semana !== "string" ||
      !dia_semana.trim() ||
      typeof tipo_residuo !== "string" ||
      !tipo_residuo.trim() ||
      !dados_geojson
    ) {
      return res.status(400).json({
        message: "Todos os campos obrigatórios devem ser preenchidos."
      });
    }

    const geojson = validarGeoJSON(dados_geojson);

    if (!geojson) {
      return res.status(400).json({
        message: "Informe um GeoJSON LineString válido, com pelo menos duas coordenadas."
      });
    }

    const rotaExistente = await obterRotaColetaPorId(id);

    if (!rotaExistente) {
      return res.status(404).json({
        message: "Rota de coleta não encontrada."
      });
    }

    const rotaAtualizada = await atualizarRotaColeta(id, {
      nome_rua: nome_rua.trim(),
      dia_semana: dia_semana.trim(),
      tipo_residuo: tipo_residuo.trim(),
      dados_geojson: JSON.stringify(geojson)
    });

    return res.status(200).json({
      message: "Rota de coleta atualizada com sucesso!",
      rota: rotaAtualizada
    });

  } catch (error) {
    console.error("Erro ao atualizar rota:", error);

    return res.status(500).json({
      message: "Erro interno ao atualizar rota de coleta."
    });
  }
}

// Exclui uma rota de coleta.
export async function excluirDadosRotaColeta(req, res) {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Informe um ID válido."
      });
    }

    const rotaExistente = await obterRotaColetaPorId(id);

    if (!rotaExistente) {
      return res.status(404).json({
        message: "Rota de coleta não encontrada."
      });
    }

    await excluirRotaColeta(id);

    return res.status(200).json({
      message: "Rota de coleta excluída com sucesso!"
    });

  } catch (error) {
    console.error("Erro ao excluir rota:", error);

    return res.status(500).json({
      message: "Erro interno ao excluir rota de coleta."
    });
  }
}