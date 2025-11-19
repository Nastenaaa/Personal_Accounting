import api from "../api";
import { PageResponse } from "../pageResponse";

export interface CategoryDto {
  id: number;
  name: string;
  categoryTypeCode: string;
}

export interface CategoryTypeDto {
  code: string;
  name: string;
}

export async function listCategories(params: {
  page?: number;
  size?: number;
  sort?: string;
  categoryType?: string;
  q?: string;
} = {}): Promise<PageResponse<CategoryDto>> {
  const response = await api.get<PageResponse<CategoryDto>>("/categories", {
    params,
  });
  return response.data;
}

export async function listCategoryTypes(): Promise<CategoryTypeDto[]> {
  const response = await api.get<CategoryTypeDto[]>(
    "/lookups/category-types"
  );
  return response.data;
}

