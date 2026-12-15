import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\LotController::index
 * @see app/Http/Controllers/LotController.php:21
 * @route '/lots'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/lots',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LotController::index
 * @see app/Http/Controllers/LotController.php:21
 * @route '/lots'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\LotController::index
 * @see app/Http/Controllers/LotController.php:21
 * @route '/lots'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LotController::index
 * @see app/Http/Controllers/LotController.php:21
 * @route '/lots'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LotController::index
 * @see app/Http/Controllers/LotController.php:21
 * @route '/lots'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LotController::index
 * @see app/Http/Controllers/LotController.php:21
 * @route '/lots'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LotController::index
 * @see app/Http/Controllers/LotController.php:21
 * @route '/lots'
 */
        indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index.form = indexForm
/**
* @see \App\Http\Controllers\LotController::store
 * @see app/Http/Controllers/LotController.php:48
 * @route '/lots'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/lots',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\LotController::store
 * @see app/Http/Controllers/LotController.php:48
 * @route '/lots'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\LotController::store
 * @see app/Http/Controllers/LotController.php:48
 * @route '/lots'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\LotController::store
 * @see app/Http/Controllers/LotController.php:48
 * @route '/lots'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\LotController::store
 * @see app/Http/Controllers/LotController.php:48
 * @route '/lots'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\LotController::update
 * @see app/Http/Controllers/LotController.php:60
 * @route '/lots/{lot}'
 */
export const update = (args: { lot: number | { id: number } } | [lot: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/lots/{lot}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\LotController::update
 * @see app/Http/Controllers/LotController.php:60
 * @route '/lots/{lot}'
 */
update.url = (args: { lot: number | { id: number } } | [lot: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { lot: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { lot: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    lot: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        lot: typeof args.lot === 'object'
                ? args.lot.id
                : args.lot,
                }

    return update.definition.url
            .replace('{lot}', parsedArgs.lot.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LotController::update
 * @see app/Http/Controllers/LotController.php:60
 * @route '/lots/{lot}'
 */
update.put = (args: { lot: number | { id: number } } | [lot: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\LotController::update
 * @see app/Http/Controllers/LotController.php:60
 * @route '/lots/{lot}'
 */
    const updateForm = (args: { lot: number | { id: number } } | [lot: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\LotController::update
 * @see app/Http/Controllers/LotController.php:60
 * @route '/lots/{lot}'
 */
        updateForm.put = (args: { lot: number | { id: number } } | [lot: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
const lots = {
    index: Object.assign(index, index),
store: Object.assign(store, store),
update: Object.assign(update, update),
}

export default lots