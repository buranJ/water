// ========================================
// LAND PARCEL TYPES
// ========================================

// Response types
export interface ILandParcel {
  id: number;
  customer_name?: string;
  address?: string;
  purpose?: string;
  area?: string | number; // Площадь участка
  status?: string; // Согласовано / Не согласовано / Согласованно под гарантийное письмо
  council_date?: string; // ✅ НОВОЕ
  request_number?: string; // ✅ НОВОЕ
  incoming_request_number?: string | null; // Входящий номер запроса БВК
  incoming_request_date?: string | null; // Дата входящего запроса БВК
  tech_council_date?: string; // ✅ НОВОЕ
  outgoing_number?: string; // Исходящий номер земельного участка
  outgoing_date?: string; // Исходящая дата земельного участка
  file?: string; // ✅ НОВОЕ
  comment?: string; // ✅ НОВОЕ
  customer?: number;
  creater?: number;
  created_at?: string;
  updated_at?: string;
  /** ТУ, связанные с участком — только в детальном ответе */
  technical_conditions?: ILandParcelTy[];
}

export interface ILandParcelTy {
  id: number;
  tu_number?: string | null;
  request_number?: string | null;
  object_name?: string | null;
  address?: string | null;
}

export type ILandParcelShort = Pick<
  ILandParcel,
  'id' | 'address' | 'purpose' | 'status' | 'request_number' | 'outgoing_number' | 'outgoing_date'
>;

/** exact — тот же дом, near — похожий номер дома, street — та же улица, дом не указан */
export interface ILandParcelMatch extends ILandParcel {
  match: 'exact' | 'near' | 'street';
}

export interface ILandParcelsListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: ILandParcel[];
}

// Request params
export interface IGetAllLandParcelsParams {
  page?: number;
  page_size?: number;
  search?: string;
  ordering?: string;
  customer?: number;
  request_number?: string; // ✅ ОБНОВЛЕНО: вместо kadastr_number
}

// ✅ ВСЕ ПОЛЯ ОПЦИОНАЛЬНЫЕ при создании
export interface ICreateLandParcelParams {
  address?: string;
  purpose?: string;
  area?: string | number; // Площадь участка
  status?: string; // Согласовано / Не согласовано / Согласованно под гарантийное письмо
  council_date?: string; // ✅ НОВОЕ
  request_number?: string; // ✅ НОВОЕ
  incoming_request_number?: string | null; // Входящий номер запроса БВК
  incoming_request_date?: string | null; // Дата входящего запроса БВК
  tech_council_date?: string; // ✅ НОВОЕ
  outgoing_number?: string; // Исходящий номер земельного участка
  outgoing_date?: string; // Исходящая дата земельного участка
  file?: File; // ✅ НОВОЕ (тип File для загрузки)
  comment?: string; // ✅ НОВОЕ
  customer?: number;
}

export interface IGetLandParcelByIdParams {
  id: number | string;
}

export interface IUpdateLandParcelParams {
  id: number | string;
  body: Partial<ICreateLandParcelParams>;
}

export interface IDeleteLandParcelParams {
  id: number | string;
}

export interface IGenerateLandParcelDocumentParams {
  id: number | string;
}

export interface IGenerateLandParcelDocumentResponse {
  detail: string;
  file_url: string;
}
export interface IGetAllLandParcelsParams {
  page?: number;
  page_size?: number;
  search?: string;
  ordering?: string;
  customer?: number;
  request_number?: string;
  customer_name?: string;
  address?: string;
  purpose?: string;
  council_date_start?: string;
  council_date_end?: string;
  tech_council_date_start?: string;
  tech_council_date_end?: string;
  outgoing_number?: string;
  outgoing_date_from?: string;
  outgoing_date_to?: string;
}
