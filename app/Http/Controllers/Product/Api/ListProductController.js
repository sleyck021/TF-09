import ProductModel from "../../../../Models/ProductModel.js";
import { Op } from "sequelize";

export default async function ListProductController(request, response) {

    const HTTP_STATUS = CONSTANTS.HTTP;

    const ALLOWED_ORDER_FIELDS = ["id", "name"];

    const ALLOWED_ORDER_DIRECTION = ["asc", "desc"];

    const limit = parseInt(request.query.limit) || 10;
    const page = parseInt(request.query.page) || 1;
    const orderBy = request.query.orderBy || "id,desc";
    const search = request.query.search || "";

    const [orderField, orderDirection] = orderBy.split(",");

    if (!ALLOWED_ORDER_FIELDS.includes(orderField)) {
        return response.status(HTTP_STATUS.BAD_REQUEST).json({ error: `Campo Order By incorreto: ${orderField}.` });
    }

    if (!ALLOWED_ORDER_DIRECTION.includes(orderDirection)) {
        return response.status(HTTP_STATUS.BAD_REQUEST).json({ error: `Direção Order By incorreto: ${orderDirection}.` });
    }

    if (limit > CONSTANTS.MAX_GET_LIMIT) {
        return response.status(HTTP_STATUS.BAD_REQUEST).json({ error: `Limit máximo: ${CONSTANTS.MAX_GET_LIMIT}.` });
    }

    if (page < 1) {
        return response.status(HTTP_STATUS.BAD_REQUEST).json({ error: 'Página deve ser maior que 0.' });
    }

    // Calcula o offset baseado na página
    const offset = (page - 1) * limit;

    // Configura filtros de busca
    const whereClause = {};
    if (search.trim()) {
        whereClause.name = {
            [Op.iLike]: `%${search}%`
        };
    }

    try {

        const { rows, count } = await ProductModel.findAndCountAll({
            where: whereClause,
            limit: limit,
            offset: offset,
            order: [[orderField, orderDirection]]
        });

        // Calcula informações de paginação
        const totalPages = Math.ceil(count / limit);
        const hasNext = page < totalPages;
        const hasPrevious = page > 1;

        return response.status(HTTP_STATUS.SUCCESS).json({
            rows: rows,
            count: count,
            limit: limit,
            page: page,
            totalPages: totalPages,
            hasNext: hasNext,
            hasPrevious: hasPrevious,
            // Mantém compatibilidade com versão anterior
            next: hasNext ? ((page * limit)) : null
        });

    } catch (error) {
        console.log(error);
        return response.status(HTTP_STATUS.SERVER_ERROR).json({ error: 'Error de servidor.' })
    }

};
