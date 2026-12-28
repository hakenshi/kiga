import { mutationOptions, type QueryClient } from "@tanstack/react-query";
import { NotFoundException } from "@/lib/exceptions/not-found/index.exception";
import { behaviorKeys } from "@/queries/behaviors/keys";
import { emotionKeys } from "@/queries/emotions/keys";
import { reactionKeys } from "@/queries/reactions/keys";
import { AuthRepository } from "@/repositories/auth-repository";
import { CategoryRepository } from "@/repositories/category-repository";
import { categoryKeys } from "./keys";

function invalidateCategories(client: QueryClient, userId: number) {
  return Promise.all([
    client.invalidateQueries({ queryKey: categoryKeys.all(userId) }),
    client.invalidateQueries({ queryKey: emotionKeys.all(userId) }),
    client.invalidateQueries({ queryKey: reactionKeys.all(userId) }),
    client.invalidateQueries({ queryKey: behaviorKeys.all(userId) }),
  ]);
}

export const categoryMutations = {
  create: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (data: CategoryInsert) =>
        CategoryRepository.create(data),
      onSuccess: (_category, _data, _result, { client }) =>
        invalidateCategories(client, userId),
    });
  },
  update: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async ({
        id,
        data,
      }: {
        id: number;
        data: Pick<CategoryUpdate, "name">;
      }) => CategoryRepository.update(id, data),
      onSuccess: (_category, _data, _result, { client }) =>
        invalidateCategories(client, userId),
    });
  },
  reorder: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (ids: number[]) => CategoryRepository.reorder(ids),
      onSuccess: (_res, _ids, _result, { client }) =>
        invalidateCategories(client, userId),
    });
  },
  remove: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (categoryId: number) => {
        const [category] = CategoryRepository.delete(categoryId);
        if (!category)
          throw new NotFoundException("Não foi possível excluir a categoria.");
        return category;
      },
      onSuccess: (_category, _id, _result, { client }) =>
        invalidateCategories(client, userId),
    });
  },
};
