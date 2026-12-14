import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\ProcurementController::store
 * @see app/Http/Controllers/ProcurementController.php:62
 * @route '/suppliers/{supplier}/procurements'
 */
export const store = (args: { supplier: number | { id: number } } | [supplier: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/suppliers/{supplier}/procurements',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ProcurementController::store
 * @see app/Http/Controllers/ProcurementController.php:62
 * @route '/suppliers/{supplier}/procurements'
 */
store.url = (args: { supplier: number | { id: number } } | [supplier: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { supplier: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { supplier: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    supplier: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        supplier: typeof args.supplier === 'object'
                ? args.supplier.id
                : args.supplier,
                }

    return store.definition.url
            .replace('{supplier}', parsedArgs.supplier.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProcurementController::store
 * @see app/Http/Controllers/ProcurementController.php:62
 * @route '/suppliers/{supplier}/procurements'
 */
store.post = (args: { supplier: number | { id: number } } | [supplier: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\ProcurementController::store
 * @see app/Http/Controllers/ProcurementController.php:62
 * @route '/suppliers/{supplier}/procurements'
 */
    const storeForm = (args: { supplier: number | { id: number } } | [supplier: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ProcurementController::store
 * @see app/Http/Controllers/ProcurementController.php:62
 * @route '/suppliers/{supplier}/procurements'
 */
        storeForm.post = (args: { supplier: number | { id: number } } | [supplier: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\ProcurementController::index
 * @see app/Http/Controllers/ProcurementController.php:23
 * @route '/procurements'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/procurements',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ProcurementController::index
 * @see app/Http/Controllers/ProcurementController.php:23
 * @route '/procurements'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProcurementController::index
 * @see app/Http/Controllers/ProcurementController.php:23
 * @route '/procurements'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ProcurementController::index
 * @see app/Http/Controllers/ProcurementController.php:23
 * @route '/procurements'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ProcurementController::index
 * @see app/Http/Controllers/ProcurementController.php:23
 * @route '/procurements'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ProcurementController::index
 * @see app/Http/Controllers/ProcurementController.php:23
 * @route '/procurements'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ProcurementController::index
 * @see app/Http/Controllers/ProcurementController.php:23
 * @route '/procurements'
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
* @see \App\Http\Controllers\ProcurementController::update
 * @see app/Http/Controllers/ProcurementController.php:85
 * @route '/procurements/{procurement}'
 */
export const update = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

update.definition = {
    methods: ["post"],
    url: '/procurements/{procurement}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ProcurementController::update
 * @see app/Http/Controllers/ProcurementController.php:85
 * @route '/procurements/{procurement}'
 */
update.url = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { procurement: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { procurement: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    procurement: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        procurement: typeof args.procurement === 'object'
                ? args.procurement.id
                : args.procurement,
                }

    return update.definition.url
            .replace('{procurement}', parsedArgs.procurement.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProcurementController::update
 * @see app/Http/Controllers/ProcurementController.php:85
 * @route '/procurements/{procurement}'
 */
update.post = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\ProcurementController::update
 * @see app/Http/Controllers/ProcurementController.php:85
 * @route '/procurements/{procurement}'
 */
    const updateForm = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ProcurementController::update
 * @see app/Http/Controllers/ProcurementController.php:85
 * @route '/procurements/{procurement}'
 */
        updateForm.post = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, options),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\ProcurementController::complete
 * @see app/Http/Controllers/ProcurementController.php:142
 * @route '/procurements/{procurement}/completion'
 */
export const complete = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: complete.url(args, options),
    method: 'patch',
})

complete.definition = {
    methods: ["patch"],
    url: '/procurements/{procurement}/completion',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\ProcurementController::complete
 * @see app/Http/Controllers/ProcurementController.php:142
 * @route '/procurements/{procurement}/completion'
 */
complete.url = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { procurement: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { procurement: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    procurement: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        procurement: typeof args.procurement === 'object'
                ? args.procurement.id
                : args.procurement,
                }

    return complete.definition.url
            .replace('{procurement}', parsedArgs.procurement.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProcurementController::complete
 * @see app/Http/Controllers/ProcurementController.php:142
 * @route '/procurements/{procurement}/completion'
 */
complete.patch = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: complete.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\ProcurementController::complete
 * @see app/Http/Controllers/ProcurementController.php:142
 * @route '/procurements/{procurement}/completion'
 */
    const completeForm = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: complete.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ProcurementController::complete
 * @see app/Http/Controllers/ProcurementController.php:142
 * @route '/procurements/{procurement}/completion'
 */
        completeForm.patch = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: complete.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    complete.form = completeForm
/**
* @see \App\Http\Controllers\ProcurementController::downloadDocument
 * @see app/Http/Controllers/ProcurementController.php:108
 * @route '/procurements/{procurement}/document'
 */
export const downloadDocument = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: downloadDocument.url(args, options),
    method: 'get',
})

downloadDocument.definition = {
    methods: ["get","head"],
    url: '/procurements/{procurement}/document',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ProcurementController::downloadDocument
 * @see app/Http/Controllers/ProcurementController.php:108
 * @route '/procurements/{procurement}/document'
 */
downloadDocument.url = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { procurement: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { procurement: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    procurement: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        procurement: typeof args.procurement === 'object'
                ? args.procurement.id
                : args.procurement,
                }

    return downloadDocument.definition.url
            .replace('{procurement}', parsedArgs.procurement.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProcurementController::downloadDocument
 * @see app/Http/Controllers/ProcurementController.php:108
 * @route '/procurements/{procurement}/document'
 */
downloadDocument.get = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: downloadDocument.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ProcurementController::downloadDocument
 * @see app/Http/Controllers/ProcurementController.php:108
 * @route '/procurements/{procurement}/document'
 */
downloadDocument.head = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: downloadDocument.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ProcurementController::downloadDocument
 * @see app/Http/Controllers/ProcurementController.php:108
 * @route '/procurements/{procurement}/document'
 */
    const downloadDocumentForm = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: downloadDocument.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ProcurementController::downloadDocument
 * @see app/Http/Controllers/ProcurementController.php:108
 * @route '/procurements/{procurement}/document'
 */
        downloadDocumentForm.get = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: downloadDocument.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ProcurementController::downloadDocument
 * @see app/Http/Controllers/ProcurementController.php:108
 * @route '/procurements/{procurement}/document'
 */
        downloadDocumentForm.head = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: downloadDocument.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    downloadDocument.form = downloadDocumentForm
const ProcurementController = { store, index, update, complete, downloadDocument }

export default ProcurementController