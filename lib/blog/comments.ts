export function commentConfig() {
  const repo = process.env.GISCUS_REPOSITORY;
  const repoId = process.env.GISCUS_REPOSITORY_ID;
  const categoryId = process.env.GISCUS_CATEGORY_ID;
  if (repo && /^[\w.-]+\/[\w.-]+$/.test(repo) && repoId && categoryId)
    return { repo: repo as `${string}/${string}`, repoId, categoryId };
}
