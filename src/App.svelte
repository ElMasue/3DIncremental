<script lang="ts">
  import ThreeViewer from './lib/ThreeViewer.svelte';
</script>

<main>
  <ThreeViewer />
</main>

<style>
  :global(body) {
    margin: 0;
    padding: 0;
    overflow: hidden;
    background-color: #0a0a0a;
  }

  main {
    width: 100vw;
    height: 100vh;
  }
</style>
