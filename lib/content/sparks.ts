import { z } from "zod";
import spark01 from "@/content/sparks/01-leaf-detectives.json";
import spark02 from "@/content/sparks/02-sparrow-chatter.json";
import spark03 from "@/content/sparks/03-bee-and-hibiscus.json";
import spark04 from "@/content/sparks/04-ant-highways.json";
import spark05 from "@/content/sparks/05-leaf-shapes.json";
import spark06 from "@/content/sparks/06-myna-voices.json";
import spark07 from "@/content/sparks/07-squirrel-stripes.json";
import spark08 from "@/content/sparks/08-snail-trails.json";
import spark09 from "@/content/sparks/09-spider-web-wonders.json";
import spark10 from "@/content/sparks/10-tree-apartment.json";
import spark11 from "@/content/sparks/11-butterfly-sunbath.json";
import spark12 from "@/content/sparks/12-clever-crow.json";
import spark13 from "@/content/sparks/13-travelling-seeds.json";
import spark14 from "@/content/sparks/14-night-sounds.json";
import { sparkSchema, type Spark } from "./schema";

/**
 * All Spark files in content/sparks/, one per day. When you add a file there,
 * import it here too (a test fails if you forget).
 */
export const ALL_SPARKS: readonly Spark[] = z
  .array(sparkSchema)
  .parse([spark01, spark02, spark03, spark04, spark05, spark06, spark07, spark08, spark09, spark10, spark11, spark12, spark13, spark14])
  .toSorted((a, b) => a.day - b.day);
