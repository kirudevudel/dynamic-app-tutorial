import { i } from "@instantdb/react";

const entities = {
  $users: i.entity({
    email: i.string().unique().indexed().optional(),
  }),
  profiles: i.entity({
    displayName: i.string().optional(),
  }),
  poems: i.entity({
    title: i.string(),
    body: i.string(),
    createdAt: i.number().indexed(),
  }),
};

const links = {
  userProfiles: {
    forward: { on: "profiles", has: "one", label: "user" },
    reverse: { on: "$users", has: "one", label: "profile" },
  },
  poemAuthors: {
    forward: { on: "poems", has: "one", label: "author" },
    reverse: { on: "profiles", has: "many", label: "poems" },
  },
};

const _schema = i.graph(entities, links);

type _AppSchema = typeof _schema;
interface AppSchema extends _AppSchema {}
const schema: AppSchema = _schema;

export type { AppSchema };
export default schema;
