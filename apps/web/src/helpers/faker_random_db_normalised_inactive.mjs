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




async function run(client) {
  const res = await client.query('SELECT NOW()');
  console.log(res.rows[0]);
}

async function selectTags(client) {
  const res = await client.query(`SELECT * FROM apps.tags `);
  const allTags = await [...res.rows];
  // console.info(allTags);
  return allTags;
}

async function bulkUpsertTags(client, data) {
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
    WITH raw_data AS (
      SELECT * FROM UNNEST (
        $1::TEXT[], $2::TEXT[], $3::TEXT[],
        $4::JSONB[], $5::TEXT[], $6::TIMESTAMP[]
      ) AS t("id", user_id, name, props, updated_by, updated_at)
    )
    ,unnest_data AS (
      SELECT
        "id", user_id, "name", JSONB_ARRAY_ELEMENTS_TEXT(props::JSONB) prop,
        updated_by, updated_at
      FROM raw_data
    )
    ,tag_upsert AS (
      INSERT INTO apps.tags ("id", user_id, name, updated_by, updated_at)
      SELECT DISTINCT "id", user_id, name, updated_by, updated_at
      FROM raw_data
      ON CONFLICT (user_id, name)
      DO UPDATE SET
        "id" = EXCLUDED."id",
        updated_by = EXCLUDED.updated_by,
        updated_at = EXCLUDED.updated_at
    )
    ,tag_upsert_inactive AS (
      INSERT INTO apps.tag_props(user_id, tag_id, prop, is_active)
      SELECT DISTINCT user_id, id tag_id, prop, false is_active
      FROM apps.tag_props tp
        LEFT JOIN unnest_data t
          ON tp.user_id = t.user_id,
          AND tp.tag_id = t.tag_id,
          AND tp.prop = t.prop
      WHERE t.prop IS NULL
      ON CONFLICT (user_id, tag_id, prop)
      DO UPDATE SET
        is_active = EXCLUDED.is_active
      WHERE EXISTING.is_active IS DISTINCT FROM EXCLUDED.is_active
    )
   ,tag_upsert_active AS (
      INSERT INTO apps.tag_props(user_id, tag_id, prop, is_active)
      SELECT DISTINCT user_id, id tag_id, prop, true is_active
      FROM apps.tag_props tp
        INNER JOIN unnest_data t
          ON tp.user_id = t.user_id,
          AND tp.tag_id = t.tag_id,
          AND tp.prop = t.prop
      ON CONFLICT (user_id, tag_id, prop)
      DO UPDATE SET
        is_active = EXCLUDED.is_active
      WHERE EXISTING.is_active IS DISTINCT FROM EXCLUDED.is_active
    )
    SELECT * FROM unnest_data
  `;

  const values = [ids, userIds, names, propses, updatedBys, updatedAts];
  const { rows } = await client.query(query, values);
  return rows;
}

async function bulkUpsertItemsInactive(client, data) {
  if (!data.length) return [];

  // 1. Split the array of objects into separate arrays per column
  const ids = data.map(u => u.id);
  const userIds = data.map(u => u.userId);
  const names = data.map(u => u.name);
  const notes = data.map(u => u.note);
  const tagses = data.map(u => JSON.stringify(u.tags));
  const propses = data.map(u => JSON.stringify(u.props));
  const updatedBys = data.map(u => u.updated_by);
  const updatedAts = data.map(u => u.updated_at);

  // 2. Use UNNEST to turn the arrays back into rows inside Postgres
  const query = `
    WITH raw_data AS (
      SELECT * FROM UNNEST (
        $1::TEXT[], $2::TEXT[], $3::TEXT[],
        $4::TEXT[], $5::JSONB[], $6::JSONB[],
        $7::TEXT[], $8::TIMESTAMP[]
      ) AS t("id", user_id, "name", note, tags, props, updated_by, updated_at)
    )
    ,unnest_data AS (
      SELECT
        "id", user_id, "name", note,
        JSONB_ARRAY_ELEMENTS_TEXT(props::JSONB->>'prop_key') prop_key,
        JSONB_ARRAY_ELEMENTS_TEXT(props::JSONB->>'prop_value') prop_value,
        JSONB_ARRAY_ELEMENTS_TEXT(tags::JSONB->>'id') tag_id,
        updated_by, updated_at
      FROM raw_data
    )
    ,item_upsert AS (
      INSERT INTO apps.items ("id", user_id, "name", note, updated_by, updated_at)
      SELECT "id", user_id, name, note, updated_by, updated_at
      FROM raw_data
      ON CONFLICT ("id", user_id)
      DO UPDATE SET
        "name" = EXCLUDED."name",
        "note" = EXCLUDED."note",
        updated_by = EXCLUDED.updated_by,
        updated_at = EXCLUDED.updated_at
    )
    ,item_tags_upsert_inactive AS (
      INSERT INTO apps.item_tags (item_id, user_id, tag_id, is_active)
      SELECT DISTINCT "id" item_id, user_id, tag_id, false is_active
      FROM apps.item_tags it
        LEFT JOIN unnest_data i
          ON i.item_id = it.item_id
          AND i.user_id = it.user_id
          AND i.tag_id = it.tag_id
      WHERE i.tag_id IS NULL
      ON CONFLICT (item_id, user_id, tag_id)
      DO UPDATE SET
        is_active = EXCLUDED.is_active
      WHERE EXISTING.is_active IS DISTINCT FROM EXCLUDED.is_active
    )
   ,item_tags_upsert_active AS (
      INSERT INTO apps.item_tags (item_id, user_id, tag_id, is_active)
      SELECT DISTINCT "id" item_id, user_id, tag_id, true is_active
      FROM apps.item_tags it
        INNER JOIN unnest_data i
          ON i.item_id = it.item_id
          AND i.user_id = it.user_id
          AND i.tag_id = it.tag_id
      ON CONFLICT (item_id, user_id, tag_id)
      DO UPDATE SET
        is_active = EXCLUDED.is_active
      WHERE EXISTING.is_active IS DISTINCT FROM EXCLUDED.is_active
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

  const values = [ids, userIds, names, notes, tagses, propses, updatedBys, updatedAts];
  const { rows } = await client.query(query, values);
  return rows;
}

async function bulkUpsertItems(client, data) {
  if (!data.length) return [];

  // 1. Split the array of objects into separate arrays per column
  const ids = data.map(u => u.id);
  const userIds = data.map(u => u.userId);
  const names = data.map(u => u.name);
  const notes = data.map(u => u.note);
  const tagses = data.map(u => JSON.stringify(u.tags));
  const propses = data.map(u => JSON.stringify(u.props));
  const updatedBys = data.map(u => u.updated_by);
  const updatedAts = data.map(u => u.updated_at);

  // 2. Use UNNEST to turn the arrays back into rows inside Postgres
  const query = `
    WITH raw_data AS (
      SELECT * FROM UNNEST (
        $1::TEXT[], $2::TEXT[], $3::TEXT[],
        $4::TEXT[], $5::JSONB[], $6::JSONB[],
        $7::TEXT[], $8::TIMESTAMP[]
      ) AS t("id", user_id, "name", note, tags, props, updated_by, updated_at)
    )
    ,unnest_data AS (
      SELECT
        "id", user_id, "name", note,
        JSONB_ARRAY_ELEMENTS_TEXT(props::JSONB->>'prop_key') prop_key,
        JSONB_ARRAY_ELEMENTS_TEXT(props::JSONB->>'prop_value') prop_value,
        JSONB_ARRAY_ELEMENTS_TEXT(tags::JSONB->>'id') tag_id,
        updated_by, updated_at
      FROM raw_data
    )
    ,item_upsert AS (
      INSERT INTO apps.items ("id", user_id, "name", note, updated_by, updated_at)
      SELECT "id", user_id, name, note, updated_by, updated_at
      FROM raw_data
      ON CONFLICT ("id", user_id)
      DO UPDATE SET
        "name" = EXCLUDED."name",
        "note" = EXCLUDED."note",
        updated_by = EXCLUDED.updated_by,
        updated_at = EXCLUDED.updated_at
    )
    ,item_tags_upsert_inactive AS (
      INSERT INTO apps.item_tags (item_id, user_id, tag_id, is_active)
      SELECT DISTINCT "id" item_id, user_id, tag_id, false is_active
      FROM apps.item_tags it
        LEFT JOIN unnest_data i
          ON i.item_id = it.item_id
          AND i.user_id = it.user_id
          AND i.tag_id = it.tag_id
      WHERE i.tag_id IS NULL
      ON CONFLICT (item_id, user_id, tag_id)
      DO UPDATE SET
        is_active = EXCLUDED.is_active
      WHERE EXISTING.is_active IS DISTINCT FROM EXCLUDED.is_active
    )
   ,item_tags_upsert_active AS (
      INSERT INTO apps.item_tags (item_id, user_id, tag_id, is_active)
      SELECT DISTINCT "id" item_id, user_id, tag_id, true is_active
      FROM apps.item_tags it
        INNER JOIN unnest_data i
          ON i.item_id = it.item_id
          AND i.user_id = it.user_id
          AND i.tag_id = it.tag_id
      ON CONFLICT (item_id, user_id, tag_id)
      DO UPDATE SET
        is_active = EXCLUDED.is_active
      WHERE EXISTING.is_active IS DISTINCT FROM EXCLUDED.is_active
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

  const values = [ids, userIds, names, notes, tagses, propses, updatedBys, updatedAts];
  const { rows } = await client.query(query, values);
  return rows;
}

async function bulkUpsertFilters(client, data) {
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

async function bulkUpsertSummariesPrev() {
  // 1. Split the array of objects into separate arrays per column
  const query = `
    WITH filters_summs AS(
      SELECT
        sf.id, sf.user_id, sf.name, 'filters' object_type
        ,SUM(CASE WHEN it.id IS NULL THEN 0 ELSE 1 END) count
      FROM apps.filters sf
        LEFT JOIN LATERAL JSONB_ARRAY_ELEMENTS_TEXT(sf.tags::JSONB)
          AS elem(tag_id) ON TRUE
        LEFT JOIN apps.items it
          LEFT JOIN LATERAL JSONB_ARRAY_ELEMENTS_TEXT(it.tags::JSONB)
            AS elem_it(item_tag_id) ON TRUE
          ON elem.tag_id::JSONB->>'id' = elem_it.item_tag_id::JSONB->>'id'
          AND it.user_id = sf.user_id
      WHERE 1 = 1
        AND (sf.soft_delete = false OR sf.soft_delete IS NULL)
        AND (it.soft_delete = false OR it.soft_delete IS NULL)
      GROUP BY 1, 2, 3, 4
    )
    ,tags_summs AS(
      SELECT t."id", t."user_id", t."name", 'tags' object_type
        ,SUM(CASE WHEN it.id IS NULL THEN 0 ELSE 1 END) count
      FROM apps.tags t LEFT JOIN (
        SELECT *
        FROM apps.items
          LEFT JOIN LATERAL JSONB_ARRAY_ELEMENTS_TEXT(tags::JSONB) AS elem(tag_id)
            ON TRUE
        ) it
        ON t.user_id = it.user_id AND t.id = it.tag_id::JSONB->>'id'
      WHERE 1 = 1
        AND (t.soft_delete = false OR t.soft_delete IS NULL)
        AND (it.soft_delete = false OR it.soft_delete IS NULL)
      GROUP BY 1, 2, 3, 4
    )
    INSERT INTO apps.summaries(id, user_id, "name", object_type, count)
    SELECT * FROM filters_summs
    UNION ALL
    SELECT * FROM tags_summs
    ON CONFLICT (id, user_id, object_type)
    DO UPDATE SET
      "name" = EXCLUDED."name",
      count = EXCLUDED.count
    RETURNING *;
  `;

  const { rows } = await client.query(query);
  return rows;
}

async function bulkUpsertSummaries() {
  // 1. Split the array of objects into separate arrays per column
  const query = `
    WITH filters_summs AS(
      SELECT
        f.id, f.user_id, f.name, 'filters' object_type
        ,SUM(CASE WHEN i.id IS NULL THEN 0 ELSE 1 END) count
      FROM apps.filters f
        LEFT JOIN apps.items i ON EXISTS (
          SELECT 1
          FROM JSONB_ARRAY_ELEMENTS_TEXT(f.tags::JSONB) AS ft
          JOIN JSONB_ARRAY_ELEMENTS_TEXT(i.tags::JSONB) AS tt
            ON ft::JSONB->>'id' = tt::JSONB->>'id'
            AND i.user_id = f.user_id
        )
      WHERE (f.soft_delete = false OR f.soft_delete IS NULL)
        AND (i.soft_delete = false OR i.soft_delete IS NULL)
      GROUP BY 1, 2, 3, 4
    )
    ,tags_summs AS(
      SELECT t."id", t."user_id", t."name", 'tags' object_type
        ,SUM(CASE WHEN i.id IS NULL THEN 0 ELSE 1 END) count
      FROM apps.tags t
        LEFT JOIN apps.items i ON EXISTS (
          SELECT 1
          FROM JSONB_ARRAY_ELEMENTS_TEXT(i.tags::JSONB) AS tt
          WHERE t.user_id = i.user_id
            AND t.id = tt::JSONB->>'id'
        )
      WHERE 1 = 1
        AND (t.soft_delete = false OR t.soft_delete IS NULL)
        AND (i.soft_delete = false OR i.soft_delete IS NULL)
      GROUP BY 1, 2, 3, 4
    )
    INSERT INTO apps.summaries(id, user_id, "name", object_type, count)
    SELECT * FROM filters_summs
    UNION ALL
    SELECT * FROM tags_summs
    ON CONFLICT (id, user_id, object_type)
    DO UPDATE SET
      "name" = EXCLUDED."name",
      count = EXCLUDED.count
    RETURNING *;
  `;

  const { rows } = await client.query(query);
  return rows;
}

function fakeTags(arraySize) {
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

async function loadTags(c, maxLoaded, maxGen) {
  for (let i = 0; i < maxLoaded; i++) {
    try {
      const data = fakeTags(maxGen);
      console.info("Tags data: ", data.slice(0, 2));
      const results = bulkUpsertTags(c, data);
      // console.info("Data Upsert result", results.slice(0, 2));
      console.info("Data Upsert result", results);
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

async function loadFilters(c, maxLoaded, maxGen, tags, user) {
  for (let i = 0; i < maxLoaded; i++) {
    try {
      const data = await fakeFilters(maxGen, tags, user);
      // console.info(data.slice(0, 2));
      const results = await bulkUpsertFilters(c, data);
      // console.info(results.slice(0, 2));
    } catch (e) {
      console.info(`Load Filters - `, e.message);
    }
  }
}

async function fakeItemsSlipProp(arraySize, tagList, user) {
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
    const prps = p.map(ip => ({
      prop_key: ip,
      prop_value: faker.word.sample()
    }))
    return { ...i, props: prps }
  })
  // console.log(combFaked)
  return combFaked;

  // return await JSON.stringify({ items: combFaked });
}

async function loadItems(c, maxLoaded, maxGen, tags, user) {
  for (let i = 0; i < maxLoaded; i++) {
    try {
      const data = await fakeItems(maxGen, tags, user);
      // console.info(data.slice(0, 2));
      const results = await bulkUpsertItems(c, data);
      // console.info(results.slice(0, 2));
    } catch (e) {
      console.info(`Load Items - `, e.message);
    }
  }
}

async function createClient() {
  const client = new Client({
    connectionString: `postgresql://${process.env.POSTGRES_USER}:${process.env.POSTGRES_PASSWORD}@${process.env.DATABASE_HOST}:${process.env.DATABASE_PORT}/${process.env.POSTGRES_DB}`,
  });
  await client.connect();


  await run();
  return client
}

function loader() {
  createClient().then(
    (c) => {
      loadTags(c, 1, 2000)
      return c;
    }
  ).then(
    (c) => {
      return c, selectTags(c)
    }
  ).then(
    (c, allTags) => {
      const alltags = allTags.map(
        (t) => ({ ...t, userId: t.user_id })
      );
      const allUserIds = [...(new Set(alltags.map((t) => t.userId)))]
    }
  ).then(
    (c) => c.end()
  );



  // let allTags = await selectTags();
  // allTags = allTags.map(
  //   (t) => ({ ...t, userId: t.user_id })
  // );

  // const allUserIds = [...(new Set(allTags.map((t) => t.userId)))]
  // await allUserIds.forEach(async (uId) => {
  //   try {
  //     const tags = allTags.filter((t) => t.userId == uId);
  //     // console.info({ uId, tags });
  //     await loadItems(client, 10, 1000, tags, uId);
  //     await loadFilters(client, 10, 1000, tags, uId);
  //   } catch (error) {
  //     console.info('Load Filters and Items - ', error.message)
  //   }
  // }).then(() => await client.end());

  // await bulkUpsertSummaries();
  // await run();
}


async function load_db() {
  const client = createClient();
  // await loadTags(client, 1, 2000);
  const allTags = await selectTags(client);
  const alltags = allTags.map(
    (t) => ({ ...t, userId: t.user_id })
  );
  const allUserIds = [...(new Set(alltags.map((t) => t.userId)))];

  await allUserIds.forEach(
    async (uId) => {
      try {
        const tags = allTags.filter((t) => t.userId == uId);
        // console.info({ uId, tags });
        await loadItems(client, 1, 1000, tags, uId);
        // await loadFilters(client, 1, 1000, tags, uId);
      } catch (error) {
        console.info('Load Filters and Items - ', error.message)
      }
    }
  ).then(
    async () => await client.end()
  );

  // await bulkUpsertSummaries();
  // await run();

}





await load_db();
