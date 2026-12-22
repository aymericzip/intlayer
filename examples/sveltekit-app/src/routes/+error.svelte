<script lang="ts">
import { page } from '$app/state';
import ErrorPage from '#lib/components/layout/ErrorPage.svelte';
</script>

<!-- A URL no route matches (`/nope`, `/fr/nope`) or an error of a page -->
<ErrorPage status={page.status} />
