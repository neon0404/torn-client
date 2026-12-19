import type { Requester } from "../../client/types";
import { PaginatedResponse } from "../../client/paginated";
import type {
  AuctionHouseListingResponse,
  AuctionHouseResponse,
  AuctionListingId,
  BazaarResponse,
  BazaarResponseSpecialized,
  ItemId,
  MarketAuctionHouseCategory,
  MarketItemHistoryResponse,
  MarketItemMarketResponse,
  MarketLookupResponse,
  MarketPointsHistoryResponse,
  MarketPropertiesResponse,
  MarketRentalsResponse,
  MarketResponse,
  MarketSelectionName,
  MarketSpecializedBazaarCategoryEnum,
  PointsMarketResponse,
  PropertyTypeId,
  TimestampResponse,
  WeaponBonusEnum,
} from "../models";

/**
 * Access the Market API endpoints
 * @category Endpoints
 */
export class MarketEndpoint {
  private readonly requester: Requester;

  constructor(requester: Requester) {
    this.requester = requester;
  }

  /** @param id - The ID for this context */
  public withId(id: string | number): MarketIdContext {
    return new MarketIdContext(this.requester, id);
  }

  /**
   * Get auction house listings
   * @param params - Optional query parameters
   */
  public async auctionhouse(params?: {
    cat?: MarketAuctionHouseCategory;
    limit?: number;
    sort?: "DESC" | "ASC";
    from?: number;
    to?: number;
    timestamp?: number | string;
  }): Promise<PaginatedResponse<AuctionHouseResponse> & AuctionHouseResponse> {
    const path = `/market/auctionhouse`;
    const query = {
      ...(params?.cat !== undefined && { cat: params.cat }),
      ...(params?.limit !== undefined && { limit: params.limit }),
      ...(params?.sort !== undefined && { sort: params.sort }),
      ...(params?.from !== undefined && { from: params.from }),
      ...(params?.to !== undefined && { to: params.to }),
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get bazaar directory
   * @param params - Optional query parameters
   */
  public async bazaar(params?: {
    cat?: MarketSpecializedBazaarCategoryEnum;
    timestamp?: number | string;
  }): Promise<BazaarResponse> {
    const path = `/market/bazaar`;
    const query = {
      ...(params?.cat !== undefined && { cat: params.cat }),
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get points market listings
   * @param params - Optional query parameters
   */
  public async pointsmarket(params?: {
    timestamp?: number | string;
  }): Promise<PointsMarketResponse> {
    const path = `/market/pointsmarket`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get points price and circulation history
   * @param params - Optional query parameters
   */
  public async pointshistory(params?: {
    limit?: number;
    sort?: "DESC" | "ASC";
    from?: number;
    to?: number;
    timestamp?: number | string;
  }): Promise<
    PaginatedResponse<MarketPointsHistoryResponse> & MarketPointsHistoryResponse
  > {
    const path = `/market/pointshistory`;
    const query = {
      ...(params?.limit !== undefined && { limit: params.limit }),
      ...(params?.sort !== undefined && { sort: params.sort }),
      ...(params?.from !== undefined && { from: params.from }),
      ...(params?.to !== undefined && { to: params.to }),
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get all available market selections
   * @param params - Optional query parameters
   */
  public async lookup(params?: {
    timestamp?: number | string;
  }): Promise<MarketLookupResponse> {
    const path = `/market/lookup`;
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
    const path = `/market/timestamp`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get any Market selection
   * @param params - Optional query parameters
   */
  public async get(params?: {
    selections?: MarketSelectionName[];
    id?: ItemId | AuctionListingId | PropertyTypeId;
    legacy?: MarketSelectionName[];
    cat?: MarketSpecializedBazaarCategoryEnum;
    bonus?: WeaponBonusEnum;
    sort?: "DESC" | "ASC";
    offset?: number;
    limit?: number;
    timestamp?: number | string;
  }): Promise<MarketResponse> {
    const path = `/market`;
    const query = {
      ...(params?.selections && { selections: params.selections.join(",") }),
      ...(params?.id !== undefined && { id: params.id }),
      ...(params?.legacy && { legacy: params.legacy.join(",") }),
      ...(params?.cat !== undefined && { cat: params.cat }),
      ...(params?.bonus !== undefined && { bonus: params.bonus }),
      ...(params?.sort !== undefined && { sort: params.sort }),
      ...(params?.offset !== undefined && { offset: params.offset }),
      ...(params?.limit !== undefined && { limit: params.limit }),
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /** @param propertyTypeId - The ID for this context */
  public withPropertyTypeId(
    propertyTypeId: string | number,
  ): MarketPropertyTypeIdContext {
    return new MarketPropertyTypeIdContext(this.requester, propertyTypeId);
  }
}

/**
 * Context class for Market API endpoints that require a "id"
 * @category Endpoints
 */
export class MarketIdContext {
  private readonly requester: Requester;
  private readonly contextId: string | number;

  constructor(requester: Requester, contextId: string | number) {
    this.requester = requester;
    this.contextId = contextId;
  }

  /**
   * Get specific item auction house listings
   * @param params - Optional query parameters
   */
  public async auctionhouselisting(params?: {
    timestamp?: number | string;
  }): Promise<AuctionHouseListingResponse> {
    const path = `/market/${this.contextId}/auctionhouselisting`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get specific item auction house listings
   * @param params - Optional query parameters
   */
  public async auctionhouse(params?: {
    cat?: MarketAuctionHouseCategory;
    limit?: number;
    sort?: "DESC" | "ASC";
    from?: number;
    to?: number;
    timestamp?: number | string;
  }): Promise<PaginatedResponse<AuctionHouseResponse> & AuctionHouseResponse> {
    const path = `/market/${this.contextId}/auctionhouse`;
    const query = {
      ...(params?.cat !== undefined && { cat: params.cat }),
      ...(params?.limit !== undefined && { limit: params.limit }),
      ...(params?.sort !== undefined && { sort: params.sort }),
      ...(params?.from !== undefined && { from: params.from }),
      ...(params?.to !== undefined && { to: params.to }),
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get item specialized bazaar directory
   * @param params - Optional query parameters
   */
  public async bazaar(params?: {
    timestamp?: number | string;
  }): Promise<BazaarResponseSpecialized> {
    const path = `/market/${this.contextId}/bazaar`;
    const query = {
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get item market listings
   * @param params - Optional query parameters
   */
  public async itemmarket(params?: {
    bonus?: WeaponBonusEnum;
    limit?: number;
    offset?: number;
    timestamp?: number | string;
  }): Promise<
    PaginatedResponse<MarketItemMarketResponse> & MarketItemMarketResponse
  > {
    const path = `/market/${this.contextId}/itemmarket`;
    const query = {
      ...(params?.bonus !== undefined && { bonus: params.bonus }),
      ...(params?.limit !== undefined && { limit: params.limit }),
      ...(params?.offset !== undefined && { offset: params.offset }),
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get item price and circulation history
   * @param params - Optional query parameters
   */
  public async itemhistory(params?: {
    limit?: number;
    sort?: "DESC" | "ASC";
    from?: number;
    to?: number;
    timestamp?: number | string;
  }): Promise<
    PaginatedResponse<MarketItemHistoryResponse> & MarketItemHistoryResponse
  > {
    const path = `/market/${this.contextId}/itemhistory`;
    const query = {
      ...(params?.limit !== undefined && { limit: params.limit }),
      ...(params?.sort !== undefined && { sort: params.sort }),
      ...(params?.from !== undefined && { from: params.from }),
      ...(params?.to !== undefined && { to: params.to }),
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }
}

/**
 * Context class for Market API endpoints that require a "propertyTypeId"
 * @category Endpoints
 */
export class MarketPropertyTypeIdContext {
  private readonly requester: Requester;
  private readonly contextId: string | number;

  constructor(requester: Requester, contextId: string | number) {
    this.requester = requester;
    this.contextId = contextId;
  }

  /**
   * Get properties market listings
   * @param params - Optional query parameters
   */
  public async properties(params?: {
    offset?: number;
    limit?: number;
    sort?: "DESC" | "ASC";
    timestamp?: number | string;
  }): Promise<
    PaginatedResponse<MarketPropertiesResponse> & MarketPropertiesResponse
  > {
    const path = `/market/${this.contextId}/properties`;
    const query = {
      ...(params?.offset !== undefined && { offset: params.offset }),
      ...(params?.limit !== undefined && { limit: params.limit }),
      ...(params?.sort !== undefined && { sort: params.sort }),
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }

  /**
   * Get properties rental listings
   * @param params - Optional query parameters
   */
  public async rentals(params?: {
    sortby?: "happy" | "cost" | "cost_per_day" | "rental_period";
    offset?: number;
    limit?: number;
    sort?: "DESC" | "ASC";
    timestamp?: number | string;
  }): Promise<
    PaginatedResponse<MarketRentalsResponse> & MarketRentalsResponse
  > {
    const path = `/market/${this.contextId}/rentals`;
    const query = {
      ...(params?.sortby !== undefined && { sortby: params.sortby }),
      ...(params?.offset !== undefined && { offset: params.offset }),
      ...(params?.limit !== undefined && { limit: params.limit }),
      ...(params?.sort !== undefined && { sort: params.sort }),
      ...(params?.timestamp !== undefined && { timestamp: params.timestamp }),
    };
    return this.requester(path, query);
  }
}
