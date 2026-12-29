import { Category } from "./category.model";

export interface Tournament{
    idTournament?: number,
    id_tournament?: number,
    idCategoryLeague: Category,
    tournamentName: string,
    startDate: string,
    endDate: string,
    matchDays: string
}