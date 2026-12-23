import type { Requester } from "../../client/types";
import { PaginatedResponse } from "../../client/paginated";
import type {
  AttackCode,
  AttackLogResponse,
  CityShopId,
  EliminationTeamId,
  FactionTerritoryEnum,
  HonorId,
  ItemId,
  ItemUid,
  LogCategoryId,
  MedalId,
  StockId,
  TimestampResponse,
  TornBankResponse,
  TornBountiesResponse,
  TornCalendarResponse,
  TornCardsResponse,
  TornChristmasTownResponse,
  TornCityShopsResponse,
  TornCityStatsResponse,
  TornCompaniesResponse,
  TornCrimeId,
  TornCrimesResponse,
  TornEducationResponse,
  TornEliminationTeamPlayersResponse,
  TornEliminationTeamsResponse,
  TornFactionHofCategory,
  TornFactionHofResponse,
  TornFactionTreeResponse,
  TornGymsResponse,
  TornHalloweenResponse,
  TornHeadlinesResponse,
  TornHofCategory,
  TornHofResponse,
  TornHonorsResponse,
  TornItemAmmoResponse,
  TornItemBonusesResponse,
  TornItemCategory,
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
  TornResponse,
  TornRockPaperScissorsResponse,
  TornSearchForCashResponse,
  TornSelectionName,
  TornShopliftingResponse,
  TornStockChartCategoryEnum,
  TornStockDetailedResponse,
  TornStocksResponse,
  TornSubcrimesResponse,
  TornTerritoriesResponse,
} from "../models";

/**
 * Access the Torn API endpoints
 * @category Endpoints
 */
export class TornEndpoint {
  private readonly requester: Requester;

  constructor(requester: Requester) {
    this.requester = requester;
  }

  /**
   * Get attack log details
   * @param params - Optional query parameters
   */
  public async attacklog(params?: {
    log?: AttackCode;
    offset?: number;
    sort?: "DESC" | "ASC";
    striptags?: "true" | "false";
    timestamp?: number | string;
  }): Promise<PaginatedResponse<AttackLogResponse> & AttackLogResponse> {
    const path = `/torn/attacklog`;
    const query = {
      ...(params?.log !== undefined && { log: params.log }),
      ...(params?.offset !== undefined && { offset: params.offset }),
      ...(params?.sort !== undefined && { sort: params.sort }),
      ...(params?.striptags !== undefined && { striptags: params.striptags }),
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get current bank rates
   * @param params - Optional query parameters
   */
  public async bank(params?: {
    timestamp?: number | string;
  }): Promise<TornBankResponse> {
    const path = `/torn/bank`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get bounties
   * @param params - Optional query parameters
   */
  public async bounties(params?: {
    limit?: number;
    offset?: number;
    timestamp?: number | string;
  }): Promise<PaginatedResponse<TornBountiesResponse> & TornBountiesResponse> {
    const path = `/torn/bounties`;
    const query = {
      ...(params?.limit !== undefined && { limit: params.limit }),
      ...(params?.offset !== undefined && { offset: params.offset }),
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get calendar information
   * @param params - Optional query parameters
   */
  public async calendar(params?: {
    timestamp?: number | string;
  }): Promise<TornCalendarResponse> {
    const path = `/torn/calendar`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get casino playing cards
   * @param params - Optional query parameters
   */
  public async cards(params?: {
    timestamp?: number | string;
  }): Promise<TornCardsResponse> {
    const path = `/torn/cards`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get Christmas Town hats, ornaments and snow globes
   * @param params - Optional query parameters
   */
  public async christmastown(params?: {
    timestamp?: number | string;
  }): Promise<TornChristmasTownResponse> {
    const path = `/torn/christmastown`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get city shops stock information
   * @param params - Optional query parameters
   */
  public async cityshops(params?: {
    timestamp?: number | string;
  }): Promise<TornCityShopsResponse> {
    const path = `/torn/cityshops`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get all companies details
   * @param params - Optional query parameters
   */
  public async companies(params?: {
    timestamp?: number | string;
  }): Promise<TornCompaniesResponse> {
    const path = `/torn/companies`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get crimes information
   * @param params - Optional query parameters
   */
  public async crimes(params?: {
    timestamp?: number | string;
  }): Promise<TornCrimesResponse> {
    const path = `/torn/crimes`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get education information
   * @param params - Optional query parameters
   */
  public async education(params?: {
    timestamp?: number | string;
  }): Promise<TornEducationResponse> {
    const path = `/torn/education`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get current standings for all elimination teams
   * @param params - Optional query parameters
   */
  public async elimination(params?: {
    timestamp?: number | string;
  }): Promise<TornEliminationTeamsResponse> {
    const path = `/torn/elimination`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get faction hall of fame positions for a specific category
   * @param params - Optional query parameters
   */
  public async factionhof(params?: {
    limit?: number;
    offset?: number;
    cat?: TornFactionHofCategory;
    timestamp?: number | string;
  }): Promise<
    PaginatedResponse<TornFactionHofResponse> & TornFactionHofResponse
  > {
    const path = `/torn/factionhof`;
    const query = {
      ...(params?.limit !== undefined && { limit: params.limit }),
      ...(params?.offset !== undefined && { offset: params.offset }),
      ...(params?.cat !== undefined && { cat: params.cat }),
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get full faction tree
   * @param params - Optional query parameters
   */
  public async factiontree(params?: {
    timestamp?: number | string;
  }): Promise<TornFactionTreeResponse> {
    const path = `/torn/factiontree`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get all gyms
   * @param params - Optional query parameters
   */
  public async gyms(params?: {
    timestamp?: number | string;
  }): Promise<TornGymsResponse> {
    const path = `/torn/gyms`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get Halloween basket upgrades
   * @param params - Optional query parameters
   */
  public async halloween(params?: {
    timestamp?: number | string;
  }): Promise<TornHalloweenResponse> {
    const path = `/torn/halloween`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get news ticker headlines
   * @param params - Optional query parameters
   */
  public async headlines(params?: {
    striptags?: "true" | "false";
    timestamp?: number | string;
  }): Promise<TornHeadlinesResponse> {
    const path = `/torn/headlines`;
    const query = {
      ...(params?.striptags !== undefined && { striptags: params.striptags }),
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get all honors
   * @param params - Optional query parameters
   */
  public async honors(params?: {
    limit?: number;
    offset?: number;
    sort?: "DESC" | "ASC";
    timestamp?: number | string;
  }): Promise<TornHonorsResponse> {
    const path = `/torn/honors`;
    const query = {
      ...(params?.limit !== undefined && { limit: params.limit }),
      ...(params?.offset !== undefined && { offset: params.offset }),
      ...(params?.sort !== undefined && { sort: params.sort }),
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get player hall of fame positions for a specific category
   * @param params - Optional query parameters
   */
  public async hof(params?: {
    limit?: number;
    offset?: number;
    cat?: TornHofCategory;
    timestamp?: number | string;
  }): Promise<PaginatedResponse<TornHofResponse> & TornHofResponse> {
    const path = `/torn/hof`;
    const query = {
      ...(params?.limit !== undefined && { limit: params.limit }),
      ...(params?.offset !== undefined && { offset: params.offset }),
      ...(params?.cat !== undefined && { cat: params.cat }),
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get information about ammo
   * @param params - Optional query parameters
   */
  public async itemammo(params?: {
    timestamp?: number | string;
  }): Promise<TornItemAmmoResponse> {
    const path = `/torn/itemammo`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get information about weapon and armor bonuses
   * @param params - Optional query parameters
   */
  public async itembonuses(params?: {
    timestamp?: number | string;
  }): Promise<TornItemBonusesResponse> {
    const path = `/torn/itembonuses`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get information about weapon upgrades
   * @param params - Optional query parameters
   */
  public async itemmods(params?: {
    timestamp?: number | string;
  }): Promise<TornItemModsResponse> {
    const path = `/torn/itemmods`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get information about items
   * @param params - Optional query parameters
   */
  public async items(params?: {
    cat?: TornItemCategory;
    sort?: "DESC" | "ASC";
    timestamp?: number | string;
  }): Promise<TornItemsResponse> {
    const path = `/torn/items`;
    const query = {
      ...(params?.cat !== undefined && { cat: params.cat }),
      ...(params?.sort !== undefined && { sort: params.sort }),
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get available log categories
   * @param params - Optional query parameters
   */
  public async logcategories(params?: {
    timestamp?: number | string;
  }): Promise<TornLogCategoriesResponse> {
    const path = `/torn/logcategories`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get all available log ids
   * @param params - Optional query parameters
   */
  public async logtypes(params?: {
    timestamp?: number | string;
  }): Promise<TornLogTypesResponse> {
    const path = `/torn/logtypes`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get all medals
   * @param params - Optional query parameters
   */
  public async medals(params?: {
    timestamp?: number | string;
  }): Promise<TornMedalsResponse> {
    const path = `/torn/medals`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get all merits
   * @param params - Optional query parameters
   */
  public async merits(params?: {
    timestamp?: number | string;
  }): Promise<TornMeritsResponse> {
    const path = `/torn/merits`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get all museum sets
   * @param params - Optional query parameters
   */
  public async museum(params?: {
    timestamp?: number | string;
  }): Promise<TornMuseumResponse> {
    const path = `/torn/museum`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get organized crimes information
   * @param params - Optional query parameters
   */
  public async organizedcrimes(params?: {
    timestamp?: number | string;
  }): Promise<TornOrganizedCrimeResponse> {
    const path = `/torn/organizedcrimes`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get active poker tables
   * @param params - Optional query parameters
   */
  public async pokertables(params?: {
    timestamp?: number | string;
  }): Promise<TornPokerTablesResponse> {
    const path = `/torn/pokertables`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get properties details
   * @param params - Optional query parameters
   */
  public async properties(params?: {
    timestamp?: number | string;
  }): Promise<TornProperties> {
    const path = `/torn/properties`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get all ranked war modes and rules
   * @param params - Optional query parameters
   */
  public async rankedwartemplates(params?: {
    timestamp?: number | string;
  }): Promise<TornRankedWarTemplatesResponse> {
    const path = `/torn/rankedwartemplates`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get rock paper scissors competition stats
   * @param params - Optional query parameters
   */
  public async rockpaperscissors(params?: {
    timestamp?: number | string;
  }): Promise<TornRockPaperScissorsResponse> {
    const path = `/torn/rockpaperscissors`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get search for cash crime statuses
   * @param params - Optional query parameters
   */
  public async searchforcash(params?: {
    timestamp?: number | string;
  }): Promise<TornSearchForCashResponse> {
    const path = `/torn/searchforcash`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get shoplifting crime statuses
   * @param params - Optional query parameters
   */
  public async shoplifting(params?: {
    timestamp?: number | string;
  }): Promise<TornShopliftingResponse> {
    const path = `/torn/shoplifting`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get daily city stats
   * @param params - Optional query parameters
   */
  public async stats(params?: {
    timestamp?: number | string;
  }): Promise<TornCityStatsResponse> {
    const path = `/torn/stats`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get all stocks
   * @param params - Optional query parameters
   */
  public async stocks(params?: {
    timestamp?: number | string;
  }): Promise<TornStocksResponse> {
    const path = `/torn/stocks`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get territory details
   * @param params - Optional query parameters
   */
  public async territory(params?: {
    ids?: FactionTerritoryEnum[];
    offset?: number;
    limit?: number;
    timestamp?: number | string;
  }): Promise<
    PaginatedResponse<TornTerritoriesResponse> & TornTerritoriesResponse
  > {
    const path = `/torn/territory`;
    const query = {
      ...(params?.ids && { ids: params.ids.join(",") }),
      ...(params?.offset !== undefined && { offset: params.offset }),
      ...(params?.limit !== undefined && { limit: params.limit }),
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get all available torn selections
   * @param params - Optional query parameters
   */
  public async lookup(params?: {
    timestamp?: number | string;
  }): Promise<TornLookupResponse> {
    const path = `/torn/lookup`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get current server time
   * @param params - Optional query parameters
   */
  public async timestamp(params?: {
    timestamp?: number | string;
  }): Promise<TimestampResponse> {
    const path = `/torn/timestamp`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get any Torn selection
   * @param params - Optional query parameters
   */
  public async get(params?: {
    selections?: TornSelectionName[];
    id?:
      | LogCategoryId
      | TornCrimeId
      | StockId
      | EliminationTeamId
      | CityShopId
      | ItemUid
      | ItemId[]
      | MedalId[]
      | HonorId[]
      | FactionTerritoryEnum[];
    legacy?: TornSelectionName[];
    striptags?: "true" | "false";
    limit?: number;
    to?: number;
    from?: number;
    sort?: "DESC" | "ASC";
    cat?:
      | TornFactionHofCategory
      | TornHofCategory
      | TornItemCategory
      | TornStockChartCategoryEnum;
    offset?: number;
    timestamp?: number | string;
  }): Promise<TornResponse> {
    const path = `/torn`;
    const query = {
      ...(params?.selections && { selections: params.selections.join(",") }),
      ...(params?.id !== undefined && { id: params.id }),
      ...(params?.legacy && { legacy: params.legacy.join(",") }),
      ...(params?.striptags !== undefined && { striptags: params.striptags }),
      ...(params?.limit !== undefined && { limit: params.limit }),
      ...(params?.to !== undefined && { to: params.to }),
      ...(params?.from !== undefined && { from: params.from }),
      ...(params?.sort !== undefined && { sort: params.sort }),
      ...(params?.cat !== undefined && { cat: params.cat }),
      ...(params?.offset !== undefined && { offset: params.offset }),
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /** @param shopId - The ID for this context */
  public withShopId(shopId: string | number): TornShopIdContext {
    return new TornShopIdContext(this.requester, shopId);
  }

  /** @param typeId - The ID for this context */
  public withTypeId(typeId: string | number): TornTypeIdContext {
    return new TornTypeIdContext(this.requester, typeId);
  }

  /** @param id - The ID for this context */
  public withId(id: string | number): TornIdContext {
    return new TornIdContext(this.requester, id);
  }

  /** @param ids - The ID for this context */
  public withIds(ids: string | number): TornIdsContext {
    return new TornIdsContext(this.requester, ids);
  }

  /** @param logCategoryId - The ID for this context */
  public withLogCategoryId(
    logCategoryId: string | number,
  ): TornLogCategoryIdContext {
    return new TornLogCategoryIdContext(this.requester, logCategoryId);
  }

  /** @param stockId - The ID for this context */
  public withStockId(stockId: string | number): TornStockIdContext {
    return new TornStockIdContext(this.requester, stockId);
  }

  /** @param crimeId - The ID for this context */
  public withCrimeId(crimeId: string | number): TornCrimeIdContext {
    return new TornCrimeIdContext(this.requester, crimeId);
  }
}

/**
 * Context class for Torn API endpoints that require a "shopId"
 * @category Endpoints
 */
export class TornShopIdContext {
  private readonly requester: Requester;
  private readonly contextId: string | number;

  constructor(requester: Requester, contextId: string | number) {
    this.requester = requester;
    this.contextId = contextId;
  }

  /**
   * Get stock information for a specific shop
   * @param params - Optional query parameters
   */
  public async cityshops(params?: {
    timestamp?: number | string;
  }): Promise<TornCityShopsResponse> {
    const path = `/torn/${this.contextId}/cityshops`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }
}

/**
 * Context class for Torn API endpoints that require a "typeId"
 * @category Endpoints
 */
export class TornTypeIdContext {
  private readonly requester: Requester;
  private readonly contextId: string | number;

  constructor(requester: Requester, contextId: string | number) {
    this.requester = requester;
    this.contextId = contextId;
  }

  /**
   * Get specific company details
   * @param params - Optional query parameters
   */
  public async companies(params?: {
    timestamp?: number | string;
  }): Promise<TornCompaniesResponse> {
    const path = `/torn/${this.contextId}/companies`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }
}

/**
 * Context class for Torn API endpoints that require a "id"
 * @category Endpoints
 */
export class TornIdContext {
  private readonly requester: Requester;
  private readonly contextId: string | number;

  constructor(requester: Requester, contextId: string | number) {
    this.requester = requester;
    this.contextId = contextId;
  }

  /**
   * Get players in a specific elimination team
   * @param params - Optional query parameters
   */
  public async eliminationteam(params?: {
    limit?: number;
    offset?: number;
    timestamp?: number | string;
  }): Promise<
    PaginatedResponse<TornEliminationTeamPlayersResponse> &
      TornEliminationTeamPlayersResponse
  > {
    const path = `/torn/${this.contextId}/eliminationteam`;
    const query = {
      ...(params?.limit !== undefined && { limit: params.limit }),
      ...(params?.offset !== undefined && { offset: params.offset }),
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }
}

/**
 * Context class for Torn API endpoints that require a "ids"
 * @category Endpoints
 */
export class TornIdsContext {
  private readonly requester: Requester;
  private readonly contextId: string | number;

  constructor(requester: Requester, contextId: string | number) {
    this.requester = requester;
    this.contextId = contextId;
  }

  /**
   * Get specific honors
   * @param params - Optional query parameters
   */
  public async honors(params?: {
    timestamp?: number | string;
  }): Promise<TornHonorsResponse> {
    const path = `/torn/${this.contextId}/honors`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get information about specific weapon and armor bonuses
   * @param params - Optional query parameters
   */
  public async itembonuses(params?: {
    timestamp?: number | string;
  }): Promise<TornItemBonusesResponse> {
    const path = `/torn/${this.contextId}/itembonuses`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get details for specific item(s)
   * @param params - Optional query parameters
   */
  public async itemdetails(params?: {
    timestamp?: number | string;
  }): Promise<TornItemDetailsResponse> {
    const path = `/torn/${this.contextId}/itemdetails`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get specific item(s) stats
   * @param params - Optional query parameters
   */
  public async itemstats(params?: {
    timestamp?: number | string;
  }): Promise<TornItemStatsResponse> {
    const path = `/torn/${this.contextId}/itemstats`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get information about items
   * @param params - Optional query parameters
   */
  public async items(params?: {
    sort?: "DESC" | "ASC";
    timestamp?: number | string;
  }): Promise<TornItemsResponse> {
    const path = `/torn/${this.contextId}/items`;
    const query = {
      ...(params?.sort !== undefined && { sort: params.sort }),
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get specific medals
   * @param params - Optional query parameters
   */
  public async medals(params?: {
    timestamp?: number | string;
  }): Promise<TornMedalsResponse> {
    const path = `/torn/${this.contextId}/medals`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }
}

/**
 * Context class for Torn API endpoints that require a "logCategoryId"
 * @category Endpoints
 */
export class TornLogCategoryIdContext {
  private readonly requester: Requester;
  private readonly contextId: string | number;

  constructor(requester: Requester, contextId: string | number) {
    this.requester = requester;
    this.contextId = contextId;
  }

  /**
   * Get available log ids for a specific log category
   * @param params - Optional query parameters
   */
  public async logtypes(params?: {
    timestamp?: number | string;
  }): Promise<TornLogTypesResponse> {
    const path = `/torn/${this.contextId}/logtypes`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }
}

/**
 * Context class for Torn API endpoints that require a "stockId"
 * @category Endpoints
 */
export class TornStockIdContext {
  private readonly requester: Requester;
  private readonly contextId: string | number;

  constructor(requester: Requester, contextId: string | number) {
    this.requester = requester;
    this.contextId = contextId;
  }

  /**
   * Get specific stock with chart history
   * @param params - Optional query parameters
   */
  public async stocks(params?: {
    cat?: TornStockChartCategoryEnum;
    timestamp?: number | string;
  }): Promise<TornStockDetailedResponse> {
    const path = `/torn/${this.contextId}/stocks`;
    const query = {
      ...(params?.cat !== undefined && { cat: params.cat }),
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }
}

/**
 * Context class for Torn API endpoints that require a "crimeId"
 * @category Endpoints
 */
export class TornCrimeIdContext {
  private readonly requester: Requester;
  private readonly contextId: string | number;

  constructor(requester: Requester, contextId: string | number) {
    this.requester = requester;
    this.contextId = contextId;
  }

  /**
   * Get Subcrimes information
   * @param params - Optional query parameters
   */
  public async subcrimes(params?: {
    timestamp?: number | string;
  }): Promise<TornSubcrimesResponse> {
    const path = `/torn/${this.contextId}/subcrimes`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }
}
