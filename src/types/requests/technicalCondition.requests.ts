import { IActEnum, IPaginationMeta } from 'types/common';
import { IGetTyById, IHistory, ILoadIncreases, ITechnicalCondition, ITyBody, ITyItem, ITyListQueryParams, ITypesTY } from 'types/entities';

export type IGetAllTechnicalConditionResponse = IPaginationMeta & {
  results: ITechnicalCondition[];
};
export type IGetAllTechnicalConditionParams = ITyListQueryParams;

export type ICreateTechnicalConditionRequest = ITyItem;
export type ICreateTechnicalConditionParams = Omit<Partial<ITyBody>, 'request_date' | 'payment_deadline'> & {
  request_date?: string;
  payment_deadline?: string;
  parent_tc_number?: string;
  increase_water?: string;
  increase_sewage?: string;
  additional_cold_water_required?: string;
  additional_sewage_amount?: string;
};

export type IGetTechnicalConditionByIdParams = { tyId: string };
export type IGetTechnicalConditionByIdResponse = IGetTyById;

export interface IUpdateTechnicalConditionParams {
  id: string;
  body: ITyBody;
}
export type IUpdateTechnicalConditionResponse = ITyItem;

export interface IPatchTechnicalConditionParams {
  id: number;
  body: Partial<ITyBody>;
}
export type IPatchTechnicalConditionResponse = ITyItem;

export type IDeleteTechnicalConditionParams = number;
export type IDeleteTechnicalConditionResponse = void;

export type ITypesTYResponse = ITypesTY[];
export type IITypesTYParams = void;

export type IGetTyHistoryResponse = IPaginationMeta & {
  results: IHistory[];
};
export type IGetTyHistoryParams = { tyId: string; page?: number; page_size?: number };

export interface IAddLoadParams {
  ty_id: string;
  water_required: string;
  pressure_required: string;
  sewage_amount: string;
  comment?: string;
  files?: File[];
}

export type IGetLoadIncreasesResponse = ILoadIncreases[];
export type IGetLoadIncreasesParams = { tyId: string };

export interface IForkMinimalParams {
  id: string;
  water_required?: string;
  pressure_required?: number;
  sewage_amount?: string;

  // Optional extras supported by TechnicalConditionBaseRequest
  fire_fighting_inner?: string;
  fire_fighting_outer?: string;

  fire_input_1?: string;
  street_pass_input_1?: string;
  free_pressure_required_input_1?: number;
  collector_diametr_fire_1?: string;

  fire_input_2?: string;
  street_pass_input_2?: string;
  free_pressure_required_input_2?: number;
  collector_diametr_fire_2?: string;

  connection_target?: string;

  // Water connection
  collector_diametr_water?: string;
  water_pipe?: string;
  street_pass_water?: string;
  provide_water?: string;

  // Sewer connection
  collector_diametr_sewer?: string;
  sewer_pipe?: string;
  street_pass_sewer?: string;
  provide_sewer?: string;

  // Flags
  is_water?: boolean;
  is_kanal?: boolean;

  // Meta
  comment?: string;
  files?: File[];
}
export type IForkMinimalResponse = ITechnicalCondition;

export type IDownloadTyPdfResponse = { blob: Blob; filename: string | null };
export type IDownloadTyPdfParams = { tyId: string };

export type IProtocolDocxResponse = { blob: Blob; filename: string | null };
export type IProtocolDocxParams = { tyId: string };

export type ILoadIncreaseDocxResponse = { blob: Blob; filename: string | null };
export type ILoadIncreaseDocxParams = { tyId: string };

export interface ICreateActTyParams {
  ty: number | string;
  status?: IActEnum;
  file?: File | string;
}

export interface IActTyResponse {
  id: number;
  file: string;
  status: IActEnum;
  ty: number;
  filename?: string;
  number?: string | null;
  date?: string;
}

/**
 * PATCH act_ty: id must be the TU id (backend looks the act up by ty_id), not the act id.
 */
export interface IPatchActTyParams {
  id: number | string; // TU id
  body: {
    status?: IActEnum;
    filename?: string;
    number?: string;
    date?: string;
  };
}

/**
 * Balance Acceptance types (generic to align with evolving backend schema)
 */
export type IBalanceAcceptance = {
  id?: number;
  ty?: number | string;
  file?: File | string;
} & Record<string, unknown>;

export type IGetBalanceAcceptanceParams = { ty_id: string };
export type IGetBalanceAcceptanceResponse = IBalanceAcceptance | null;

export interface ICreateBalanceAcceptanceParams {
  body: IBalanceAcceptance & { ty: number | string };
}
export type ICreateBalanceAcceptanceResponse = IBalanceAcceptance;

export interface IPutBalanceAcceptanceParams {
  ty_id: string;
  body: IBalanceAcceptance;
}
export type IPutBalanceAcceptanceResponse = IBalanceAcceptance;

export interface IPatchBalanceAcceptanceParams {
  ty_id: string;
  body: Partial<IBalanceAcceptance>;
}
export type IPatchBalanceAcceptanceResponse = IBalanceAcceptance;

export type IDeleteBalanceAcceptanceParams = { ty_id: string };
