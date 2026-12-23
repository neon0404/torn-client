import type {
  AttackLogResponse,
  TimestampResponse,
  TornBankResponse,
  TornBountiesResponse,
  TornCalendarResponse,
  TornCardsResponse,
  TornChristmasTownResponse,
  TornCityShopsResponse,
  TornCityStatsResponse,
  TornCrimesResponse,
  TornEducationResponse,
  TornEliminationTeamPlayersResponse,
  TornEliminationTeamsResponse,
  TornFactionHofResponse,
  TornFactionTreeResponse,
  TornGymsResponse,
  TornHalloweenResponse,
  TornHeadlinesResponse,
  TornHofResponse,
  TornHonorsResponse,
  TornItemAmmoResponse,
  TornItemBonusesResponse,
  TornItemDetailsResponse,
  TornItemModsResponse,
  TornItemStatsResponse,
  TornItemsResponse,
  TornLogCategoriesResponse,
  TornLogTypesResponse,
  TornLookupResponse,
  TornMedalsResponse,
  TornMeritsResponse,
  TornMuseumResponse,
  TornOrganizedCrimeResponse,
  TornPokerTablesResponse,
  TornProperties,
  TornRankedWarTemplatesResponse,
  TornRockPaperScissorsResponse,
  TornStockDetailedResponse,
  TornStocksResponse,
  TornSubcrimesResponse,
  TornTerritoriesNoLinksResponse,
  TornTerritoriesResponse,
} from ".";

/** @category Models */
export type TornResponse =
  | TornSubcrimesResponse
  | TornCrimesResponse
  | TornCalendarResponse
  | TornHofResponse
  | TornFactionHofResponse
  | TornLogTypesResponse
  | TornCardsResponse
  | TornItemsResponse
  | TornRockPaperScissorsResponse
  | TornCityStatsResponse
  | TornLogCategoriesResponse
  | TornEducationResponse
  | TornMeritsResponse
  | TornOrganizedCrimeResponse
  | TornItemStatsResponse
  | TornHonorsResponse
  | TornItemDetailsResponse
  | TornEliminationTeamsResponse
  | TornCityShopsResponse
  | TornEliminationTeamPlayersResponse
  | TornMedalsResponse
  | TornBankResponse
  | TornHalloweenResponse
  | TornHeadlinesResponse
  | TornBountiesResponse
  | TornGymsResponse
  | TornPokerTablesResponse
  | TornItemAmmoResponse
  | TornItemBonusesResponse
  | TornProperties
  | TornFactionTreeResponse
  | AttackLogResponse
  | TornMuseumResponse
  | TornRankedWarTemplatesResponse
  | TornStockDetailedResponse
  | TornStocksResponse
  | TornTerritoriesResponse
  | TornTerritoriesNoLinksResponse
  | TornItemModsResponse
  | TornChristmasTownResponse
  | TornLookupResponse
  | TimestampResponse;
