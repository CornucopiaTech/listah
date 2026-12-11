import { faker } from '@faker-js/faker';
import path from 'path';
import { Client } from 'pg';
import { loadEnvFile } from 'node:process';

// import * as fs from 'fs';



const file_name = import.meta.filename;
const file_dir = import.meta.dirname;
const app_src_dir = path.dirname(file_dir);
const app_dir = path.dirname(app_src_dir);
const apps_dir = path.dirname(app_dir);
const prj_root_dir = path.dirname(apps_dir);
const local_infra_dir = path.join(prj_root_dir, "local-infra");
const env_path = path.join(local_infra_dir, ".env");

loadEnvFile(env_path); // Pass your custom relative or absolute path


// console.log({ file_name });
// console.log({ file_dir });
// console.log({ app_src_dir });
// console.log({ app_dir });
// console.log({ apps_dir });
// console.log({ prj_root_dir });
// console.log({ local_infra_dir });
// console.log({ env_path });
// console.log(process.env);

const client = new Client({
  connectionString: `postgresql://${process.env.POSTGRES_USER}:${process.env.POSTGRES_PASSWORD}@${process.env.DATABASE_HOST}:${process.env.DATABASE_PORT}/${process.env.POSTGRES_DB}`,
});
await client.connect();

async function run() {
  const res = await client.query('SELECT NOW()');
  console.log(res.rows[0]);
}


const maxUsers = 10;
const possibleUserIds = faker.helpers.multiple(
  () => faker.string.uuid(), { count: 2 * maxUsers }
);
const updaters = [
  "AUDIT_UPDATER_ENUM_UNSPECIFIED",
  "AUDIT_UPDATER_ENUM_FRONTEND",
  "AUDIT_UPDATER_ENUM_SYSOPS"
];
const allUserIds = [
  "user_2w6Aa0oNT0bhplyZZarP03PD4MJ",
  ...faker.helpers.uniqueArray(possibleUserIds, maxUsers)
];



async function selectTags() {
  const res = await client.query(`SELECT * FROM apps.tags `);
  const allTags = await [...res.rows];
  // console.info(allTags);
  return allTags;
}

async function bulkUpsertTags(data) {
  if (!data.length) return [];

  // 1. Split the array of objects into separate arrays per column
  const ids = data.map(u => u.id);
  const userIds = data.map(u => u.userId);
  const names = data.map(u => u.name);
  const propses = data.map(u => JSON.stringify(u.props));
  const updatedBys = data.map(u => u.updated_by);
  const updatedAts = data.map(u => u.updated_at);

  // 2. Use UNNEST to turn the arrays back into rows inside Postgres
  const query = `
    INSERT INTO apps.tags (id, user_id, name, props, updated_by, updated_at)
    SELECT * FROM UNNEST (
      $1::TEXT[], $2::TEXT[], $3::TEXT[],
      $4::JSONB[], $5::TEXT[], $6::TIMESTAMP[]
    )
    ON CONFLICT (user_id, name)
    DO UPDATE SET
      id = EXCLUDED.id,
      props = EXCLUDED.props,
      updated_by = EXCLUDED.updated_by,
      updated_at = EXCLUDED.updated_at
    RETURNING *;
  `;

  const values = [ids, userIds, names, propses, updatedBys, updatedAts];
  const { rows } = await client.query(query, values);
  return rows;
}

async function bulkUpsertItems(data) {
  if (!data.length) return [];

  // 1. Split the array of objects into separate arrays per column
  const ids = data.map(u => u.id);
  const userIds = data.map(u => u.userId);
  const names = data.map(u => u.name);
  const notes = data.map(u => u.note);
  const tagses = data.map(u => JSON.stringify(u.tags));
  const updatedBys = data.map(u => u.updated_by);
  const updatedAts = data.map(u => u.updated_at);

  // 2. Use UNNEST to turn the arrays back into rows inside Postgres
  const query = `
    WITH incoming AS (
      SELECT * FROM UNNEST (
        $1::TEXT[], $2::TEXT[], $3::TEXT[],
        $4::TEXT[], $5::JSONB[], $6::TEXT[],
        $7::TIMESTAMP[]
      ) AS t(id, user_id, name, note, tags, updated_by, updated_at)
    )
    INSERT INTO apps.items (id, user_id, name, note, tags, updated_by, updated_at)
    SELECT * FROM incoming
    ON CONFLICT (id, user_id)
    DO UPDATE SET
      name = EXCLUDED.name,
      note = EXCLUDED.note,
      tags = EXCLUDED.tags,
      updated_by = EXCLUDED.updated_by,
      updated_at = EXCLUDED.updated_at
    RETURNING *;
  `;

  const values = [ids, userIds, names, notes, tagses, updatedBys, updatedAts];
  const { rows } = await client.query(query, values);
  return rows;
}

async function bulkUpsertFilters(data) {
  if (!data.length) return [];

  // 1. Split the array of objects into separate arrays per column
  const ids = data.map(u => u.id);
  const userIds = data.map(u => u.userId);
  const names = data.map(u => u.name);
  const tagses = data.map(u => JSON.stringify(u.tags));
  const updatedBys = data.map(u => u.updated_by);
  const updatedAts = data.map(u => u.updated_at);



  // 2. Use UNNEST to turn the arrays back into rows inside Postgres
  const query = `
    WITH incoming AS (
      SELECT * FROM UNNEST (
        $1::TEXT[], $2::TEXT[], $3::TEXT[],
        $4::JSONB[], $5::TEXT[], $6::TIMESTAMP[]
      ) AS t(id, user_id, name, tags, updated_by, updated_at)
    )
    INSERT INTO apps.filters (id, user_id, name, tags, updated_by, updated_at)
    SELECT * FROM incoming
    ON CONFLICT (name, user_id)
    DO UPDATE SET
      id = EXCLUDED.id,
      tags = EXCLUDED.tags,
      updated_by = EXCLUDED.updated_by,
      updated_at = EXCLUDED.updated_at
    RETURNING *;
  `;

  const values = [ids, userIds, names, tagses, updatedBys, updatedAts];
  const { rows } = await client.query(query, values);
  return rows;
}

export function fakeTags(arraySize) {
  let maxProps = 10 * arraySize;
  const maxTagProps = 10;
  const possiblePropIndex = [...Array(maxTagProps).keys()].filter(i => i > 0);

  let allProps = faker.helpers.multiple(() => faker.word.noun(), { count: 2 * maxProps });
  let updaters = ["AUDIT_UPDATER_ENUM_UNSPECIFIED", "AUDIT_UPDATER_ENUM_FRONTEND", "AUDIT_UPDATER_ENUM_SYSOPS"];

  // allProps = faker.helpers.uniqueArray(allProps, maxProps);
  allProps = [...new Set(allProps)];

  let combFaked = faker.helpers.multiple(
    () => ({
      id: faker.string.uuid(),
      userId: faker.helpers.arrayElement(allUserIds),
      name: faker.word.sample(),
      props: faker.helpers.uniqueArray(faker.helpers.multiple(
        () => (faker.helpers.arrayElement(allProps)),
        {
          count: { min: 1, max: faker.helpers.arrayElement(possiblePropIndex) }
        }
      ), maxTagProps),

      "updated_by": faker.helpers.arrayElement(updaters),
      "updated_at": faker.helpers.arrayElement([faker.date.past(), null]),
    }),
    { count: 2 * arraySize }
  );
  // Prevent duplicate tag name
  const uniqueTagNames = [...new Set(combFaked.map(i => i.name))];
  const uniqueCombFaked = uniqueTagNames.reduce((acc, it) => {
    return [...acc, combFaked.filter((i) => i.name == it)[0]]
  }, []);
  return uniqueCombFaked;
  // return JSON.stringify({ tags: uniqueCombFaked });
}

async function loadTags(maxLoaded, maxGen) {
  for (let i = 0; i < maxLoaded; i++) {
    try {
      const data = fakeTags(maxGen);
      const results = bulkUpsertTags(data);
      // console.info(results);
    } catch (e) {
      console.info(e)
    }
  }
}

async function fakeFilters(arraySize, tagList, user) {
  // console.log('fakeFilters - ', tagList.slice(0, 2))
  const maxFilterTag = 5;
  // const allTags = await tagList.map(i => i.id);
  const allTags = await tagList.map(i => ({ id: i.id, user_id: i.user_id, name: i.name }));

  const possibleTagIndex = [...Array(allTags.length).keys()].filter(i => i > 0);

  let combFaked = await faker.helpers.multiple(
    () => ({
      id: faker.string.uuid(),
      userId: user,
      name: faker.lorem.sentence(),
      tags: faker.helpers.uniqueArray(faker.helpers.multiple(
        () => (faker.helpers.arrayElement(allTags)),
        {
          count: { min: 1, max: faker.helpers.arrayElement(possibleTagIndex) }
        }
      ), maxFilterTag),

      "updated_by": faker.helpers.arrayElement(updaters),
      "updated_at": faker.helpers.arrayElement([faker.date.past(), null]),
    }),
    { count: arraySize }
  );
  return combFaked;
  // return await JSON.stringify({ filters: combFaked });
}

async function loadFilters(maxLoaded, maxGen, tags, user) {
  for (let i = 0; i < maxLoaded; i++) {
    try {
      const data = await fakeFilters(maxGen, tags, user);
      // console.info(data.slice(0, 2));
      const results = await bulkUpsertFilters(data);
      // console.info(results.slice(0, 2));
    } catch (e) {
      console.info(`Load Filters - `, e.message);
    }
  }
}

async function fakeItems(arraySize, tagList, user) {
  const maxItemTags = 7;
  const maxItemProps = 12;
  const possibleTagIndex = [...Array(maxItemTags).keys()].filter(i => i > 0);
  // const allTags = await tagList.map(i => i.id);
  const allTags = await tagList.map(i => ({ id: i.id, user_id: i.user_id, name: i.name }));

  let combFaked = await faker.helpers.multiple(
    () => ({
      id: faker.string.uuid(),
      userId: user,
      name: faker.lorem.sentence(),
      note: faker.lorem.sentence(),
      tags: faker.helpers.uniqueArray(faker.helpers.multiple(
        () => (faker.helpers.arrayElement(allTags)),
        {
          count: { min: 1, max: faker.helpers.arrayElement(possibleTagIndex) }
        }
      ), maxItemTags),
      "updated_by": faker.helpers.arrayElement(updaters),
      "updated_at": faker.helpers.arrayElement([faker.date.past(), null]),
    }),
    { count: arraySize }
  );
  combFaked = combFaked.map((i) => {
    let p = i.tags.reduce((acc, t) => {
      return [...acc, ...tagList.filter(tl => tl.id == t.id)[0].props];
    }, [])
    p = new Set(p)
    p = [...p]
    const possiblePropIndex = [...Array(maxItemProps).keys()].filter(i => i > 0);
    const prps = Object.fromEntries(
      faker.helpers.multiple(
        () => ([faker.helpers.arrayElement(p), faker.word.sample()]),
        { count: { min: 1, max: faker.helpers.arrayElement(possiblePropIndex) } }
      )
    )
    return { ...i, props: prps }
  })
  // console.log(combFaked)
  return combFaked;

  // return await JSON.stringify({ items: combFaked });
}

async function loadItems(maxLoaded, maxGen, tags, user) {
  for (let i = 0; i < maxLoaded; i++) {
    try {
      const data = await fakeItems(maxGen, tags, user);
      // console.info(data.slice(0, 2));
      const results = await bulkUpsertItems(data);
      // console.info(results.slice(0, 2));
    } catch (e) {
      console.info(`Load Items - `, e.message);
    }
  }
}

async function load_db() {
  await run();

  await loadTags(1, 2000);

  let allTags = await selectTags();
  allTags = allTags.map(
    (t) => ({ ...t, userId: t.user_id })
  );

  const allUserIds = [...(new Set(allTags.map((t) => t.userId)))]
  await allUserIds.forEach(async (uId) => {
    try {
      const tags = allTags.filter((t) => t.userId == uId);
      // console.info({ uId, tags });
      await loadItems(10, 1000, tags, uId);
      await loadFilters(10, 1000, tags, uId);
    } catch (error) {
      console.info('Load Filters and Items - ', error.message)
    }
  });

  await run();
}





load_db()//.then(async () => await client.end());
